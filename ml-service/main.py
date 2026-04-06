from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import pandas as pd
import joblib
import os
from sys import path
path.append(os.path.dirname(__file__))
from prediction_models import (
    get_debris_growth_forecast,
    get_risk_matrix_data,
    get_orbital_decay_prediction,
    get_conjunction_frequency,
    get_debris_source_classification,
    get_kessler_index,
    get_orbital_anomalies
)

app = FastAPI(title="Space Debris ML Service", version="4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained XGBoost model on boot
try:
    model = joblib.load("collision_model.pkl")
    print("✅ Successfully loaded XGBoost Model!")
except Exception as e:
    print("❌ Failed to load model. Did you run train_model.py?")
    model = None

class ConjunctionFeatures(BaseModel):
    distance: float
    relativeVelocity: float
    altitudeDifference: float

class SatelliteData(BaseModel):
    name: str
    altitude: float
    velocity_x: float
    velocity_y: float
    velocity_z: float

@app.get("/")
def health_check():
    return {"status": "ok", "service": "ML Service v4.0", "endpoints": 7}

@app.post("/predict-risk")
def predict_risk(features: ConjunctionFeatures):
    if model is None:
        risk = np.exp(-features.distance / 2)
        return {"risk_score": float(np.clip(risk, 0.0, 1.0))}
    input_data = pd.DataFrame([{
        'distance': features.distance,
        'relativeVelocity': features.relativeVelocity,
        'altitudeDifference': features.altitudeDifference
    }])
    predicted_risk = model.predict(input_data)[0]
    return {"risk_score": float(np.clip(predicted_risk, 0.0, 1.0))}

@app.post("/analyze-anomalies")
def analyze_anomalies(data: List[SatelliteData]):
    # Convert Pydantic objects to dictionaries for the model function
    dict_data = [item.dict() for item in data]
    return {"anomalies": get_orbital_anomalies(dict_data)}

@app.get("/predict-growth")
def predict_growth():
    return {"prediction": get_debris_growth_forecast()}

@app.get("/risk-matrix")
def risk_matrix(solar_flux: Optional[float] = 150):
    return {"matrix": get_risk_matrix_data(solar_flux)}

@app.get("/orbital-decay")
def orbital_decay():
    return {"data": get_orbital_decay_prediction()}

@app.get("/conjunction-frequency")
def conjunction_frequency():
    return {"data": get_conjunction_frequency()}

@app.get("/debris-sources")
def debris_sources():
    return {"data": get_debris_source_classification()}

@app.get("/kessler-index")
def kessler_index():
    return {"data": get_kessler_index()}
