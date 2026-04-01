# Smart E-Waste Management System

This is a complete proof-of-concept student demo implementing a full-stack IoT Smart Waste Route Optimization System.

## Features
- **Real-Time IoT Simulated Data**: A Node.js simulator generates bin data continuously and pushes it to Mock DynamoDB tables.
- **Dynamic Optimization Engine**: Uses a configurable weighting matrix to prioritize bins near or above thresholds (default > 70%).
- **Graph-based Route calculation**: Calculates optimized point-to-point traversal using Dijkstra's shortest path dynamically applied locally over only required waypoints.
- **Live React Dashboard**: Visually displays IoT fill rates mapped securely over HTTP polling.

## Project Structure
- `/backend`: Node.js, Express, Dijkstra Logic, Generator Script
- `/frontend`: React.js, Vanilla CSS, Vite

## Getting Started

### 1. Terminal 1 (Run Backend & IoT Simulator)
```bash
cd backend
npm install
npm install aws-sdk express cors dotenv nodemon axios -y

# Start the IoT Mock generator AND the backend express Server at the same time:
node simulator/iotGenerator.js &
node server.js
```

### 2. Terminal 2 (Run Frontend Dashboard)
```bash
cd frontend
npm install
npm install axios
npm run dev
```

### Notes on AWS
This demo project is configured with a built-in `Mock Mode` meaning it functions totally offline without you needing to enter valid AWS credentials. The `dynamoService.js` routes all operations to an In-Memory Object structure imitating AWS operations.

If you desire to switch to Live AWS later:
1. Open `backend/.env`
2. Add your production `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.
3. Stop and restart backend.
