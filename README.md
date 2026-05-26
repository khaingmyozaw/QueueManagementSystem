# Queue Management System

Full-stack real-time queue management for hospital workflows.

## Tech Stack
- Backend: Node.js, Express, MongoDB, Socket.IO, JWT
- Frontend: React + Vite + Socket.IO Client

## Roles
- Admin
- Reception
- Staff
- TV

## Features
- Reception can register patients and generate sequential tokens (e.g., T-001).
- Staff service points: Doctor, Counseling, Lab, Pharmacy.
- Staff actions: Call Next, Recall, Skip/Hold, Transfer, Complete.
- Admin can configure TV display mode:
  - MIRRORED: both TVs show all departments.
  - TARGETED: TV1 => Doctor/Counseling, TV2 => Lab/Pharmacy.
- Real-time queue and display updates via WebSockets.

## Run
### Backend
```bash
cd backend
npm install
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Default backend URL: `http://localhost:5000`.
