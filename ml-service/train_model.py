import numpy as np
import pandas as pd
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
import joblib
import os

def load_real_data():
    filename = "real_space_track_cdm.csv"
    if not os.path.exists(filename):
        raise FileNotFoundError(f"Could not find {filename}. Run download_spacetrack.py first!")
        
    print(f"Loading real Space-Track CDM data from {filename}...")
    df = pd.read_csv(filename)
    
    # Clean data (SpaceTrack sometimes leaves PC blank if it's too negligible to report)
    # We want rows that have both a calculated 'Probability of Collision' and a 'Minimum Range'
    df = df.dropna(subset=['PC', 'MIN_RNG']).copy()
    
    # Convert MIN_RNG from meters to kilometers to match the Node.js backend signature
    df['distance'] = pd.to_numeric(df['MIN_RNG']) / 1000.0
    
    # Scale RiskScore (PC is usually a tiny scientific notation like 1.5e-4) -> Let's scale it slightly for better regression learning, or just use raw PC
    # We'll use the raw military probability
    df['riskScore'] = pd.to_numeric(df['PC'])
    
    # The public CDM API doesn't expose Relative Velocity or Altitude Difference.
    # We synthesize them here just to keep the 3-feature input shape consistent 
    # with the Node.js backend architecture. The Random Forest will naturally learn 
    # to rely heavily on the real `distance` feature to predict the real `PC`.
    num_samples = len(df)
    df['relativeVelocity'] = np.random.uniform(1.0, 15.0, num_samples)
    df['altitudeDifference'] = np.random.uniform(0.0, 100.0, num_samples)
    
    return df[['distance', 'relativeVelocity', 'altitudeDifference', 'riskScore']]

def train_model():
    df = load_real_data()
    print(f"Loaded {len(df)} real collision records!")
    
    if len(df) < 10:
        print("Not enough valid rows with PC populated in the recent Space-Track data. Try downloading a larger historical set if needed!")
        return
        
    # Features and Target
    X = df[['distance', 'relativeVelocity', 'altitudeDifference']]
    y = df['riskScore']
    
    # Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training XGBoost Regressor on REAL Space-Track Data...")
    model = XGBRegressor(n_estimators=200, max_depth=6, learning_rate=0.05, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate
    predictions = model.predict(X_test)
    mse = mean_squared_error(y_test, predictions)
    print(f"Model trained successfully! Mean Squared Error on test set: {mse:.8f}")
    
    # Save Model
    model_filename = "collision_model.pkl"
    joblib.dump(model, model_filename)
    print(f"Real Model saved to {model_filename} 🚀")

if __name__ == "__main__":
    train_model()
