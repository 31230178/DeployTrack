# DeployTrack

A full-stack MERN application built to help small teams manage software projects, track deployments across environments, and monitor release issues in one place.

**Author:** Samiksha Pawar (`31230178@vupune.ac.in`)  
**Repository:** https://github.com/31230178/DeployTrack

---

## Features

- **User Authentication:** Register and sign in securely using JWT-based authentication.
- **Workspace Overview:** Quick stats showing total projects, deployments, successful/failed counts, recent deployments, and open issues.
- **Project Management:** Create, view, and manage projects in your workspace.
- **Deployment Tracking:** Log new deployments with version numbers, target environments (Development, Staging, Production), and status tracking (Pending, In Progress, Success, Failed).
- **Issue Tracking:** Report and review release-related issues linked to deployments.

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, custom CSS
- **Backend:** Node.js, Express.js, JWT, bcryptjs, CORS
- **Database:** MongoDB Atlas with Mongoose

## Project Structure

```text
DeployTrack/
├── backend/
│   ├── config/          # MongoDB connection setup (db.js)
│   ├── middleware/      # Auth verification & error handling
│   ├── models/          # Mongoose schemas (User, Project, Deployment, Issue)
│   ├── routes/          # Express API routes
│   ├── .env.example     # Environment variable template
│   ├── package.json
│   └── server.js        # Entry point for Express server
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Auth, Dashboard, Projects, Deployments, Issues
│   │   ├── api.js       # Axios instance & API helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/         # Add your login.png and dashboard.png here
├── .gitignore
├── package.json         # Root scripts using concurrently
└── README.md
```

## Setup & Running Locally

### 1. Clone the repository
```bash
git clone https://github.com/31230178/DeployTrack.git
cd DeployTrack
```

### 2. Install dependencies
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure environment variables
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the application
From the root `DeployTrack` folder, run:
```bash
npm run dev
```
This starts both servers together:
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`

## Screenshots

*(Add your screenshots into a `screenshots/` folder in the repo root and name them `login.png` and `dashboard.png`.)*

- Login Page: `screenshots/login.png`
- Workspace Dashboard: `screenshots/dashboard.png`

## Testing & Bugs Fixed

During local testing, I tested registration, login, project creation, deployment logging, and dashboard aggregation against MongoDB Atlas. Key issues encountered and fixed:

1. **MongoDB Atlas authentication failure (`bad auth`)**
   - *Cause:* The backend crashed on startup because the database username in `backend/.env` (`31230178_db_user`) did not match the actual MongoDB Atlas user (`31230178_db_samiksha`), which caused `ERR_CONNECTION_REFUSED` on the frontend.
   - *Fix:* Verified the user under Atlas Database Access, corrected `MONGODB_URI`, and restarted the server.
2. **CORS preflight error on local network URL**
   - *Cause:* Accessing the frontend at `http://192.168.29.254:5173` was blocked by CORS because `CLIENT_URL` only allowed `http://localhost:5173`.
   - *Fix:* Tested on `http://localhost:5173` matching `CLIENT_URL` and verified API requests succeeded.
3. **Port conflicts from multiple terminals**
   - *Cause:* Running multiple `npm run dev` instances bumped Vite from port `5173` to `5174`/`5175`.
   - *Fix:* Cleaned up extra processes and ran both backend and frontend from a single terminal using `concurrently`.

## Known Limitations

- Deployment status updates are manual (no direct CI/CD webhook integration yet).
- No email notifications or password-reset flow implemented yet.
- CORS defaults to a single `CLIENT_URL` origin in `.env` for local development.

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension** to assist with development and debugging while independently verifying every change locally:

1. **Project Structure Setup:** Used Code0 to organize the `backend/` and `frontend/` folders cleanly (models, routes, middleware, pages). Verified by running `npm run dev` and checking that all routes loaded without errors.
2. **API & Authentication Flow:** Used Code0 to help structure JWT auth routes (`/api/auth/register`, `/api/auth/login`) and protected middleware. Verified by testing login/register flows and confirming unauthorized requests are rejected.
3. **Debugging MongoDB Connection (`bad auth`):** Used Code0 to trace the backend crash that showed up as `ERR_CONNECTION_REFUSED` in the browser. Independently checked MongoDB Atlas Database Access, fixed the username mismatch, and confirmed the API responded on port `5000`.
4. **Resolving CORS Issues:** Used Code0 to interpret the browser CORS preflight error when accessing the app via local IP vs `localhost`. Verified the fix by logging in at `http://localhost:5173/login`.
5. **UI & Dashboard Verification:** Used Code0 while refining the React dashboard and deployment pages. Tested end-to-end by creating a project (`Job Management Application`) and logging a deployment (`v1.0.0`, Development, Pending), confirming the dashboard metrics updated from MongoDB.
