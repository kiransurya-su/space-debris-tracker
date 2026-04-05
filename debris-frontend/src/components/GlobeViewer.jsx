import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import useWebSocket from 'react-use-websocket';

export default function GlobeViewer({ filters }) {
    const cesiumContainer = useRef(null);
    const viewerRef = useRef(null);
    const entitiesRef = useRef({}); // Store references to entities by ID to update them dynamically

    const [satellites, setSatellites] = useState([]);
    const [loading, setLoading] = useState(true);

    // WebSocket Connection to Node.js backend
    const { lastJsonMessage } = useWebSocket('ws://localhost:5001', {
        shouldReconnect: () => true,
        reconnectAttempts: 10,
        reconnectInterval: 3000,
    });

    // 1. Initialize Cesium Globe Once
    useEffect(() => {
        // Suppress Ion token requirements correctly for 1.138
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
            // High-stability Satellite Imagery (ArcGIS via Template to avoid async 'getDerivedResource' crashes)
            baseLayer: new Cesium.ImageryLayer(new Cesium.UrlTemplateImageryProvider({
                url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                maximumLevel: 19,
                credit: 'Esri World Imagery'
            }))
        });

        // --- SPACE HUD VISIBILITY SETTINGS ---
        viewer.scene.globe.show = true;
        viewer.scene.skyAtmosphere.show = true; // Re-enable atmosphere for space look
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.globe.enableLighting = false; // Keep fully lit for 24/7 visibility
        
        // Deep space base color
        viewer.scene.globe.baseColor = Cesium.Color.BLACK;
        
        // Hide sun/moon and set stationary light source
        viewer.scene.sun.show = false;
        viewer.scene.moon.show = false;
        viewer.scene.light = new Cesium.DirectionalLight({
            direction: new Cesium.Cartesian3(1, 0, -1)
        });

        // CENTERed view: Move camera higher and set pitch for a centered Earth
        viewer.camera.setView({
            destination: Cesium.Cartesian3.fromDegrees(0, 0, 18000000), // Centered lon/lat at a higher altitude
            orientation: {
                heading: Cesium.Math.toRadians(0),
                pitch: Cesium.Math.toRadians(-90), // Looking straight down at center
                roll: 0
            }
        });

        // Auto-rotation logic
        let isUserInteracting = false;
        let resumeTimeout = null;
        const ROTATION_SPEED = 0.3; // degrees per second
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
                const response = await axios.get('http://localhost:5001/api/satellites?limit=1000');
                setSatellites(response.data.data);
                setLoading(false);
            } catch (error) {
                console.error("Error loading satellites:", error);
                setLoading(false);
            }
        };
        fetchSats();
    }, []);

    // 3. Render Entities with Red/Green Tracking Status
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer || satellites.length === 0) return;

        viewer.entities.removeAll();
        entitiesRef.current = {};

        satellites.forEach(sat => {
            const { latitude, longitude, altitude } = sat.position;

            // Filter logic
            if (filters.searchQuery && !sat.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return;
            if (altitude > filters.maxAltitude) return;

            // TYPE LOGIC: Debris vs Satellite
            const isDebris = sat.type === 'DEBRIS';
            const isHighRisk = altitude < 500;
            
            // Color Coding: Debris is always Red/Orange, Satellites are Green (unless low altitude)
            const statusColor = isDebris ? '#ff4444' : (isHighRisk ? '#f59e0b' : '#22c55e');
            const statusText = isDebris ? 'DEBRIS' : (isHighRisk ? 'POTENTIAL_RISK' : 'NOMINAL');

            const position = Cesium.Cartesian3.fromDegrees(longitude, latitude, altitude * 1000);
            
            const entity = viewer.entities.add({
                id: sat._id,
                name: sat.name,
                position: position,
                point: {
                    pixelSize: isDebris ? 4 : 6, // Debris points are slightly smaller
                    color: Cesium.Color.WHITE,
                    outlineColor: Cesium.Color.fromCssColorString(statusColor),
                    outlineWidth: isDebris ? 2 : 4,
                    translucencyByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.2)
                },
                description: `
          <div style="padding:15px; background:rgba(0,0,0,0.85); color:${statusColor}; font-family:'Share Tech Mono', monospace; border:2px solid ${statusColor}; text-transform: uppercase;">
            <h3 style="margin:0 0 10px 0; color:#fff; border-bottom: 2px solid ${statusColor}; padding-bottom: 5px;">[ ${sat.name} ]</h3>
            <table style="width: 100%; font-size: 13px; line-height: 1.8;">
              <tr><td style="color:${statusColor}80">OBJECT TYPE</td><td style="text-align:right; color:#fff; font-weight:bold">${sat.type || 'UNKNOWN'}</td></tr>
              <tr><td style="color:${statusColor}80">ALTITUDE</td><td style="text-align:right; color:#fff">${altitude.toFixed(2)} KM</td></tr>
              <tr><td style="color:${statusColor}80">VELOCITY</td><td style="text-align:right; color:#fff">${(sat.velocity ? Math.sqrt(sat.velocity.x ** 2 + sat.velocity.y ** 2 + sat.velocity.z ** 2).toFixed(2) : "UNSTABLE")} KM/S</td></tr>
              <tr><td style="color:${statusColor}80">LATITUDE</td><td style="text-align:right; color:#fff">${latitude.toFixed(4)}</td></tr>
              <tr><td style="color:${statusColor}80">LONGITUDE</td><td style="text-align:right; color:#fff">${longitude.toFixed(4)}</td></tr>
              <tr><td style="color:${statusColor}80">STATUS</td><td style="text-align:right; color:${statusColor}; font-weight:bold">${statusText}</td></tr>
            </table>
          </div>
        `
            });
            entitiesRef.current[sat._id] = entity;
        });

    }, [satellites, filters]);

    // 4. Handle Real-Time WebSocket Updates
    useEffect(() => {
        if (lastJsonMessage && lastJsonMessage.type === 'TRACKING_UPDATE') {
            const viewer = viewerRef.current;
            if (!viewer) return;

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
    }, [lastJsonMessage]);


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
