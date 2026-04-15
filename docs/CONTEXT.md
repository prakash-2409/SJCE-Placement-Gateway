# Placement Eligibility Portal — Project Context

## What this project is
A MERN stack portal for St. Joseph's Group of Institutions to track, verify, and 
shortlist students for placement drives based on 8 defined eligibility checkpoints 
across 3 salary tiers (Upto 5 LPA / Above 5 LPA / Above 10 LPA).

## Tech stack
- Frontend: React 18 (Vite) + React Router v6 + Axios + React Query + Tailwind CSS
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- File storage: Cloudinary
- Auth: JWT in httpOnly cookies

## Roles
- admin: Can import students, verify proofs, export shortlists, manage deadlines
- student: Can view checkpoints, upload proofs, track their tier eligibility

## Key rules (never violate)
- Tier is always calculated server-side. Never set from client.
- Every approval action must write an AuditLog entry in the same transaction.
- Submissions use isSuperseded pattern. Old proofs are never deleted.
- Students cannot reset their own password. Admin does it.
- GATE exemption is final once confirmed by student.

## Current status
Last updated: 2026-04-12
Last completed task: Project documentation structure initialized.
Next task: Scaffold project structure and set up MongoDB connection.

## How to start coding right now
1. Read PROGRESS.md to see what is done and what is next
2. Read HANDOFF.md for the exact next step
3. Read the relevant section of API.md or FRONTEND.md for the feature you are building
4. Do not change anything in DATABASE.md structure without updating it here first
