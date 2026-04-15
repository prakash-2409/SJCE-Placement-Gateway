# System Architecture

## Overview
The Placement Eligibility Portal uses a standard MERN stack architecture (MongoDB, Express.js, React, Node.js).

## Folder Structure
```text
/
├── client/          # Vite + React frontend
├── server/          # Node.js + Express backend
└── docs/            # Project documentation (Single Source of Truth)
```

## Data Flow
- Client requests go to Express API server.
- The server validates requests, performs business logic, and persists to MongoDB using Mongoose.
- File uploads are managed via Cloudinary (or local storage during dev) before references are stored in MongoDB.
- All mutating actions on verification must be logged to the Audit mechanism.
