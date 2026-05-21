StoreRatingPlatform
StoreRatingPlatform is a full-stack web application for discovering and rating local stores. Users can sign up, log in, and rate stores on a 1–5 star scale. Store owners can manage their stores and view ratings, while admins can manage the entire platform.

Architecture
Backend: Node.js, Express.js, PostgreSQL
Frontend: React, Redux Toolkit, React Router, Tailwind CSS
Features
User Authentication: Register, login, and logout with JWT-based authentication. Optional email confirmation coming soon.
User Roles:
normal: View and rate stores.
store_owner: Create and manage stores.
admin: Full platform management.
Store Management:
Normal users can search and filter stores by name and address.
Store owners can edit their store details.
Ratings System:
Submit and update ratings (upsert).
View average rating and total ratings.
Real-time updates for averages.
Responsive Dashboard: A modern dashboard showing all stores with detailed information and user ratings.
File Structure
Project
StoreRatingPlatform/
├── .env: Environment variables (not in git)
├── backend/: Backend API (Node.js + Express + PostgreSQL)
│   ├── server.js: Express app entry point
│   ├── routes/: API route handlers
│   ├── middleware/: Auth middleware
│   └── config/: Database configuration
├── frontend/: Frontend web app (React)
│   ├── src/components/: React components
│   ├── src/redux/: Redux Toolkit store
│   └── src/services/: API services
├── .gitignore: Files excluded from version control
├── README.md: This file
└── package.json, package-lock.json: Project dependencies
Database
PostgreSQL with:

users table: id, name, email, password, address, role
stores table: id, name, email, address, owner_id
ratings table: id, user_id, store_id, rating
Getting Started
Prerequisites
Node.js ≥ 14
PostgreSQL ≥ 13
API Setup
cd backend
npm install
npm start
API will be available at http://localhost:5000
Frontend Setup
cd frontend
npm install
npm run dev
Frontend will be available at http://localhost:5173
Environment Variables
Create a .env file in the project root with:

PORT=5000
DATABASE_URL=postgresql://youruser:yourpassword@localhost:5432/store_ratings
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:5173
