import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import useWebSocket from 'react-use-websocket';
import * as satelliteJs from 'satellite.js';

export default function GlobeViewer({ filters }) {
    const cesiumContainer = useRef(null);
    const viewerRef = useRef(null);
    const entitiesRef = useRef({}); 
    const [satellites, setSatellites] = useState([]);
    const [loading, setLoading] = useState(true);

    // WebSocket Connection to Node.js backend
    const WS_URL = import.meta.env.VITE_WS_URL || (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.host;
    const { lastJsonMessage } = useWebSocket(WS_URL, {
        shouldReconnect: () => true,
        reconnectAttempts: 10,
        reconnectInterval: 3000,
    });

    // 1. Initialize Cesium Globe Once
    useEffect(() => {
        Cesium.Ion.defaultAccessToken = null;

        const viewer = new Cesium.Viewer(cesiumContainer.current, {
            animation: false,
            baseLayerPicker: false,
            fullscreenButton: false,
            geocoder: false,
            homeButton: false,
            infoBox: true,
            sceneModePicker: false,
            selectionIndicator: true,
            timeline: false,
            navigationHelpButton: false,
            navigationInstructionsInitiallyVisible: false,
            baseLayer: new Cesium.ImageryLayer(new Cesium.UrlTemplateImageryProvider({
                url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                maximumLevel: 19,
                credit: 'Esri World Imagery'
            }))
        });

        viewer.scene.globe.show = true;
        viewer.scene.skyAtmosphere.show = true;
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.globe.enableLighting = false;
        viewer.scene.globe.baseColor = Cesium.Color.BLACK;
        viewer.scene.sun.show = false;
        viewer.scene.moon.show = false;
        viewer.scene.light = new Cesium.DirectionalLight({
            direction: new Cesium.Cartesian3(1, 0, -1)
        });

        viewer.camera.setView({
            destination: Cesium.Cartesian3.fromDegrees(0, 0, 18000000),
            orientation: {
                heading: Cesium.Math.toRadians(0),
                pitch: Cesium.Math.toRadians(-90),
                roll: 0
            }
        });

        let isUserInteracting = false;
        let resumeTimeout = null;
        const ROTATION_SPEED = 0.3;
        const RESUME_DELAY = 5000;

        const pauseRotation = () => {
            isUserInteracting = true;
            if (resumeTimeout) clearTimeout(resumeTimeout);
            resumeTimeout = setTimeout(() => {
                isUserInteracting = false;
            }, RESUME_DELAY);
        };

        const canvas = viewer.canvas;
        canvas.addEventListener('mousedown', pauseRotation);
        canvas.addEventListener('wheel', pauseRotation);
        canvas.addEventListener('touchstart', pauseRotation);

        const rotateGlobe = () => {
            if (!isUserInteracting && !viewer.isDestroyed()) {
                viewer.camera.rotateRight(Cesium.Math.toRadians(ROTATION_SPEED * 0.05));
            }
        };

        viewer.clock.onTick.addEventListener(rotateGlobe);
        viewerRef.current = viewer;

        return () => {
            if (canvas) {
                canvas.removeEventListener('mousedown', pauseRotation);
                canvas.removeEventListener('wheel', pauseRotation);
                canvas.removeEventListener('touchstart', pauseRotation);
            }
            if (resumeTimeout) clearTimeout(resumeTimeout);
            if (!viewer.isDestroyed()) {
                viewer.clock.onTick.removeEventListener(rotateGlobe);
                viewer.destroy();
            }
        };
    }, []);

    // 2. Fetch Initial Satellite Data
    useEffect(() => {
        const fetchSats = async () => {
            try {
                const API_URL = import.meta.env.VITE_API_URL || '/api';
                const response = await axios.get(`${API_URL}/satellites?limit=1000`);
                setSatellites(response.data.data);
                setLoading(false);
            } catch (error) {
                console.error("Error loading satellites:", error);
                setLoading(false);
            }
        };
        fetchSats();
    }, []);

    // 3. Render and Update Entities with Propagation
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer || satellites.length === 0) return;

        viewer.entities.removeAll();
        entitiesRef.current = {};

        const predictionTime = new Date(Date.now() + (filters.timeOffset || 0) * 60000);

        satellites.forEach(sat => {
            // Apply Filters (with defaults if keys are missing from parent)
            const showDebris = filters.showDebris !== false;
            const showSatellites = filters.showSatellites !== false;

            if (sat.type === 'DEBRIS' && !showDebris) return;
            if (sat.type === 'SATELLITE' && !showSatellites) return;
            if (filters.searchQuery && !sat.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return;

            let position;
            let currentLat = sat.position.latitude;
            let currentLon = sat.position.longitude;
            let currentAlt = sat.position.altitude;

            // If Time Offset > 0, propagate locally using satellite.js
            if (filters.timeOffset > 0 && sat.tleLine1 && sat.tleLine2) {
                try {
                    const satrec = satelliteJs.twoline2satrec(sat.tleLine1, sat.tleLine2);
                    const pv = satelliteJs.propagate(satrec, predictionTime);
                    if (pv.position) {
                        const gmst = satelliteJs.gstime(predictionTime);
                        const geo = satelliteJs.eciToGeodetic(pv.position, gmst);
                        currentLat = satelliteJs.degreesLat(geo.latitude);
                        currentLon = satelliteJs.degreesLong(geo.longitude);
                        currentAlt = geo.height;
                    }
                } catch (e) {
                    // Fallback to static if propagation fails
                }
            }

            position = Cesium.Cartesian3.fromDegrees(currentLon, currentLat, currentAlt * 1000);
            
            const isDebris = sat.type === 'DEBRIS';
            const statusColor = isDebris ? '#ff4444' : '#22c55e';
            const statusText = isDebris ? 'DEBRIS' : 'ACTIVE_SATELLITE';

            const entity = viewer.entities.add({
                id: sat._id,
                name: sat.name,
                position: position,
                point: {
                    pixelSize: isDebris ? 4 : 6,
                    color: Cesium.Color.WHITE,
                    outlineColor: Cesium.Color.fromCssColorString(statusColor),
                    outlineWidth: 2,
                    translucencyByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.2)
                },
                description: `
          <div style="padding:15px; background:rgba(0,0,0,0.9); color:${statusColor}; font-family:monospace; border:1px solid ${statusColor};">
            <h3 style="margin:0 0 10px 0; border-bottom: 1px solid ${statusColor}; text-transform:uppercase;">[ ${sat.name} ]</h3>
            <p>TIME: ${predictionTime.toLocaleTimeString([], { hour12: false })}</p>
            <p>ALTITUDE: ${currentAlt.toFixed(2)} KM</p>
            <p>LAT/LON: ${currentLat.toFixed(2)}, ${currentLon.toFixed(2)}</p>
            <p>TYPE: ${statusText}</p>
            ${filters.timeOffset > 0 ? '<p style="color:#f59e0b">PREDICTION_MODE: ACTIVE</p>' : ''}
          </div>`
            });
            entitiesRef.current[sat._id] = entity;
        });

    }, [satellites, filters]);

    // 4. Handle Real-Time WebSocket Updates
    useEffect(() => {
        if (lastJsonMessage && lastJsonMessage.type === 'TRACKING_UPDATE') {
            const viewer = viewerRef.current;
            if (!viewer) return;

            // Only update if not in prediction mode (Time Machine overrides live updates)
            if (filters.timeOffset === 0) {
              lastJsonMessage.data.forEach(update => {
                  const entity = entitiesRef.current[update._id];
                  if (entity) {
                      const newPos = Cesium.Cartesian3.fromDegrees(
                          update.position.longitude,
                          update.position.latitude,
                          update.position.altitude * 1000
                      );
                      entity.position = newPos;
                  }
              });
            }
        }
    }, [lastJsonMessage, filters.timeOffset]);

    return (
        <div className="w-full h-full relative">
            <div ref={cesiumContainer} className="w-full h-full absolute inset-0 z-0" />
            {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-50">
                    <p className="text-green-500 font-mono text-sm animate-pulse tracking-[0.4em]">INITIATING GLOBAL SWEEP... 0%</p>
                </div>
            )}
        </div>
    );
}
