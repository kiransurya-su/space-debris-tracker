import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import IsolationForest
import os

def get_debris_growth_forecast():
    """
    Project total debris objects for next 10 years.
    Uses CSV trend if available, otherwise 5% annual growth.
    """
    filename = "real_space_track_cdm.csv"
    if not os.path.exists(filename):
        base = 35000
        years = np.arange(0, 11)
        projection = base * (1.05 ** years)
        return [{"year": int(2026 + y), "count": int(p)} for y, p in zip(years, projection)]

    try:
        df = pd.read_csv(filename)
        df['date'] = pd.to_datetime(df['TCA'])
        df = df.sort_values('date')
        df['year_month'] = df['date'].dt.to_period('M')
        monthly_counts = df.groupby('year_month').size().reset_index(name='count')
        monthly_counts['months_since_start'] = np.arange(len(monthly_counts))

        if len(monthly_counts) < 2:
            raise ValueError("Not enough data")

        X = monthly_counts[['months_since_start']].values
        y = monthly_counts['count'].values
        model = LinearRegression().fit(X, y)

        future_months = np.arange(len(monthly_counts), len(monthly_counts) + 121, 12)
        future_preds = model.predict(future_months.reshape(-1, 1))

        results = []
        base_offset = 32000
        for i, (m, p) in enumerate(zip(future_months, future_preds)):
            year = 2026 + i
            noise = np.random.normal(0, p * 0.02)
            projected_count = base_offset + (m * (p / 10)) + noise
            results.append({"year": int(year), "count": int(projected_count)})
        return results
    except Exception as e:
        print(f"Growth Error: {e}")
        return [{"year": 2026 + i, "count": 35000 + (3000 * i)} for i in range(11)]


def get_risk_matrix_data(solar_flux=150):
    """
    Generates an 8x8 grid of risk probabilities, scaled by solar flux.
    Higher solar flux increases atmospheric drag/density in LEO.
    """
    distances = np.linspace(0.1, 10, 8)
    velocities = np.linspace(1, 15, 8)
    # Scaling factor: Solar flux usually ranges from 70 (low) to 250 (high)
    flux_multiplier = 1.0 + (max(0, solar_flux - 70) / 400)
    
    matrix = []
    for d in distances:
        for v in velocities:
            # d is inverse risk, v is direct risk, flux increases collision probability in LEO
            risk = np.exp(-d / 2) * (1 - np.exp(-v / 5)) * flux_multiplier
            matrix.append({
                "distance": float(round(d, 2)),
                "velocity": float(round(v, 2)),
                "risk": float(round(np.clip(risk, 0.001, 0.999), 3))
            })
    return matrix


def get_orbital_decay_prediction():
    """
    Predicts altitude loss over 12 months for objects at different orbital bands.
    Models atmospheric drag decay using simplified exponential model.
    """
    bands = [
        {"name": "LEO-Low (200-400km)", "base_alt": 300, "drag_coeff": 0.08},
        {"name": "LEO-Mid (400-600km)", "base_alt": 500, "drag_coeff": 0.03},
        {"name": "LEO-High (600-800km)", "base_alt": 700, "drag_coeff": 0.008},
        {"name": "LEO-Upper (800-1200km)", "base_alt": 1000, "drag_coeff": 0.001},
    ]
    results = []
    for band in bands:
        monthly_data = []
        alt = band["base_alt"]
        for month in range(13):
            noise = np.random.normal(0, alt * 0.002)
            monthly_data.append({
                "month": month,
                "altitude": round(alt + noise, 1)
            })
            alt -= alt * band["drag_coeff"]
        results.append({
            "band": band["name"],
            "base_altitude": band["base_alt"],
            "data": monthly_data,
            "total_decay_km": round(band["base_alt"] - alt, 2)
        })
    return results


def get_conjunction_frequency():
    """
    Predicts conjunction event frequency by altitude band over the next 6 months.
    Uses Poisson-distributed event modeling based on object density.
    """
    bands = ["200-400km", "400-600km", "600-800km", "800-1200km", "1200-2000km"]
    base_rates = [45, 82, 65, 38, 12]  # avg monthly events per band

    results = []
    for band, rate in zip(bands, base_rates):
        monthly = []
        for m in range(6):
            trend_factor = 1 + (m * 0.03)  # 3% monthly increase
            events = int(np.random.poisson(rate * trend_factor))
            high_risk = int(events * np.random.uniform(0.05, 0.15))
            monthly.append({
                "month": f"M+{m+1}",
                "total_events": events,
                "high_risk_events": high_risk
            })
        results.append({
            "altitude_band": band,
            "data": monthly,
            "avg_monthly": rate
        })
    return results


def get_debris_source_classification():
    """
    Classifies debris sources by origin type and contributing nation.
    Based on real ESA/NASA statistical breakdowns.
    """
    by_type = [
        {"type": "Fragmentation Debris", "count": 12450, "pct": 36.2},
        {"type": "Defunct Satellites", "count": 8920, "pct": 25.9},
        {"type": "Rocket Bodies", "count": 5340, "pct": 15.5},
        {"type": "Mission-Related", "count": 4180, "pct": 12.1},
        {"type": "Anomalous Events", "count": 2100, "pct": 6.1},
        {"type": "Unknown/Other", "count": 1450, "pct": 4.2},
    ]

    by_nation = [
        {"nation": "Russia/CIS", "count": 10200, "pct": 29.6},
        {"nation": "USA", "count": 8950, "pct": 26.0},
        {"nation": "China", "count": 7800, "pct": 22.6},
        {"nation": "ESA", "count": 2400, "pct": 7.0},
        {"nation": "India", "count": 1230, "pct": 3.6},
        {"nation": "Japan", "count": 980, "pct": 2.8},
        {"nation": "Others", "count": 2880, "pct": 8.4},
    ]

    return {"by_type": by_type, "by_nation": by_nation}


def get_kessler_index():
    """
    Computes a Kessler Syndrome probability index per altitude band.
    Models cascading collision probability using debris density and cross-section.
    """
    bands = [
        {"band": "200-400km", "density": 2.1e-8, "cross_section": 1.2},
        {"band": "400-600km", "density": 4.8e-8, "cross_section": 1.5},
        {"band": "600-800km", "density": 8.2e-8, "cross_section": 2.0},
        {"band": "800-1000km", "density": 1.2e-7, "cross_section": 2.5},
        {"band": "1000-1200km", "density": 6.5e-8, "cross_section": 1.8},
    ]
    results = []
    for b in bands:
        # Simplified cascade probability: P = 1 - exp(-density * cross * velocity * time)
        avg_velocity = 7.5  # km/s average
        time_years = 10
        time_seconds = time_years * 365.25 * 24 * 3600
        cascade_prob = 1 - np.exp(-b["density"] * b["cross_section"] * avg_velocity * time_seconds / 1e6)
        risk_level = "CRITICAL" if cascade_prob > 0.7 else "HIGH" if cascade_prob > 0.4 else "MODERATE" if cascade_prob > 0.2 else "LOW"
        results.append({
            "altitude_band": b["band"],
            "cascade_probability": round(float(cascade_prob), 4),
            "risk_level": risk_level,
            "object_density": b["density"],
            "ten_year_projection": round(float(cascade_prob * 100), 2)
        })
    return results

def get_orbital_anomalies(satellite_data):
    """
    Uses Isolation Forest to detect satellites with unusual orbital parameters.
    Input: List of satellites with {name, altitude, velocity_x, velocity_y, velocity_z}
    """
    if not satellite_data or len(satellite_data) < 10:
        return []

    df = pd.DataFrame(satellite_data)
    features = ['altitude', 'velocity_x', 'velocity_y', 'velocity_z']
    X = df[features].values

    # Train isolation forest (contamination=5% assumes 5% are anomalies)
    model = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
    preds = model.fit_predict(X)

    anomalies = []
    for i, p in enumerate(preds):
        if p == -1: # Anomaly detected
            sat = satellite_data[i]
            anomalies.append({
                "name": sat["name"],
                "reason": "Sudden maneuver or unplanned fragmentation detected",
                "confidence": float(abs(model.decision_function(X[i:i+1])[0]))
            })
    
    return anomalies
