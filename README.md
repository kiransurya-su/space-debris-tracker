# 🛰️ Space Debris Tracker

A real-time, 3D Mission Control dashboard that tracks active satellites and orbital space debris. This application uses actual orbital data and Machine Learning models trained on US Space Force collision records to predict high-risk conjunctions in Earth's orbit.

## ✨ Features

- **Live 3D Global Tracking:** View real-time positions of satellites and debris mapped accurately over a fully interactive 3D Earth (powered by CesiumJS).
- **AI Collision Prediction:** An integrated Python Machine Learning service (Random Forest) trained on 10,000 real-world Conjunction Data Messages from Space-Track.org scores the risk of objects crashing in real time.
- **Mission Control Dashboard:** A premium, dark-mode glassmorphism UI featuring live analytical charts, altitude distributions, and real-time alerts.
- **Live Data Ingestion:** Background Node.js workers constantly fetch up-to-date Two-Line Element (TLE) orbital math from Celestrak.
- **High-Performance Math:** Utilizes Spatial Hashing algorithms to calculate distances between thousands of objects without crashing the system.
- **WebSocket Streaming:** Telemetry and AI Risk Scores are streamed continuously to the frontend dashboard.

---

## 🏗️ Architecture

The application is built out of three fully synced subsystems:

1. **`debris-frontend` (React + Vite + Cesium + Tailwind CSS)**: The Mission Control UI dashboard running on port `5173`.
2. **`debris-backend` (Node.js + Express + MongoDB + WebSockets)**: The director that handles database syncs, spatial hashing mathematics, API endpoints, and real-time data streaming on port `5001`.
3. **`ml-service` (Python + FastAPI + Scikit-Learn)**: The AI brain that trains the Machine Learning model on historical data and provides surgical risk predictions on port `8000`.

---

## 3.3.1 Data Acquisition and Integration

- This module is responsible for collecting orbital data from public sources such as Space-Track and Celestrak.
- It automates the retrieval of TLE datasets to ensure continuous and up-to-date tracking information.
- The module validates incoming data to maintain accuracy and consistency in orbital parameters.

This module acts as the foundation of the system by ensuring that reliable and updated data is continuously fed into the pipeline. It enables real-time monitoring and prevents inconsistencies in downstream processing.

**Fig. 3.3.1 Data Acquisition and Integration**

![Fig. 3.3.1 Data Acquisition and Integration](docs/figures/fig-3-3-1-data-acquisition.svg)

---

## 🚀 How to Run the Project

### Prerequisites
Make sure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/en) (v18+)
*   [Python 3](https://www.python.org/)
*   [MongoDB](https://www.mongodb.com/) (Running locally or a URI available)

### Step 1: Install Dependencies

You must install dependencies for all three folders. Open separate terminal windows or run these sequentially:

**Backend:**
```bash
cd debris-backend
npm install
```

**Frontend:**
```bash
cd debris-frontend
npm install
```

**ML Service:**
```bash
cd ml-service
# It is highly recommended to use a virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
```

### Step 2: Configure Environment Variables

In the `debris-backend` directory, create a `.env` file with your specific configurations:
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/debrisTracker
SPACE_TRACK_USER=your_email@example.com
SPACE_TRACK_PASS=your_space_track_password
ML_SERVICE_URL=http://127.0.0.1:8000
```
*(Note: You'll need an account at Space-Track.org to pull live collision training data).*

### Step 3: Run the AI Pipeline and Backend Server

We have created an automated bash script that will handle downloading real-world ML data, retraining the Random Forest model, and starting both the Python and Node.js servers simultaneously.

From the root `debris-backend` directory, run:
```bash
cd debris-backend
bash start_pipeline.sh
```
*(This will boot both Port 8000 and Port 5001. Wait until you see "System Online" or "Connected" logs).*

### Step 4: Launch the Mission Control Dashboard

In a new terminal window, start the React application:
```bash
cd debris-frontend
npm run dev
```

Navigate to **[http://localhost:5173](http://localhost:5173)** in your browser. 
Welcome to Mission Control! 🌍 

---

## 🛠️ Technology Stack
*   **Web Framework:** React 19, Vite
*   **3D Rendering:** CesiumJS, Three.js
*   **Styling:** Tailwind CSS v4, Lucide React Icons
*   **Backend Server:** Node.js, Express.js, WebSockets (`ws`)
*   **Database:** MongoDB, Mongoose
*   **Machine Learning:** Python, FastAPI, Scikit-Learn, Pandas
*   **Analytics Visualization:** Recharts
