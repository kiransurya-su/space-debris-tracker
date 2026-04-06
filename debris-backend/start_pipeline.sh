#!/bin/bash
# script to download real collision data, train model, and start both backend servers

echo "🚀 Starting Space Debris Tracker Backend & ML Pipeline..."

# 1. Enter the ML Service Directory
cd ../ml-service || exit

# 2. Download Fresh Space-Track Data
echo "📊 Downloading today's latest Space-Track.org collision data..."
python3 download_spacetrack.py

# 3. Retrain the AI Model with the fresh data
echo "🧠 Retraining the Random Forest AI model..."
python3 train_model.py

# 4. Start the Python FastAPI Server in the background
echo "🟢 Starting Python ML Service (Port 8001)..."
# Using 8001 to match ML_SERVICE_URL in debris-backend/.env
uvicorn main:app --port 8001 &
ML_PID=$!

# Wait a few seconds for the ML service to warm up
sleep 3

# 5. Start the Node.js Backend Server
echo "🟢 Starting Node.js Director (Port 5001)..."
cd ../debris-backend || exit
PORT=5001 npm run dev &
NODE_PID=$!

# 6. Handle shutdown cleanly when the user presses CTRL+C
trap "echo 'Shutting down servers...'; kill $ML_PID; kill $NODE_PID; exit" SIGINT SIGTERM

# Keep the script running so the servers stay alive
echo "✅ Both servers are running. Press CTRL+C to stop."
wait
