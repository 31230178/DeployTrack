# DeployTrack – Software Deployment & Release Management System

DeployTrack is a MERN-stack application for managing software projects, recording deployment activity, tracking release status and reporting deployment-related issues.

> **Assessment note:** DeployTrack records and tracks deployment information. It does not execute real cloud deployments or connect to a CI/CD provider.

## Features

- User registration and login with JWT authentication and bcrypt password hashing.
- User-owned project management (create, read, update and delete).
- Deployment records with project, version, environment, notes and status.
- Deployment status updates: Pending, In Progress, Successful and Failed.
- Issue reporting with priority and resolution status.
- Dashboard statistics calculated from MongoDB data.
- Search and status filtering in the frontend.
- API validation, authentication middleware, rate limiting and centralized error handling.
- Responsive interface for desktop and mobile screens.

## Technology stack

- Frontend: React 18, Vite, React Router, Axios, Lucide React, CSS.
- Backend: Node.js, Express.js.
- Database: MongoDB with Mongoose.
- Authentication: JSON Web Tokens and bcrypt.
- API testing: Postman (recommended).

## Architecture

```text
Browser (React + Vite)
        |
        | HTTP / JSON (Axios)
        v
Express REST API (Node.js)
        |
        | Mongoose
        v
MongoDB
```

The backend is organized into routes, models, middleware and configuration. The frontend is organized into pages, shared UI components and an API service.

## Requirements

- Node.js 20 or later (Node.js 20 LTS recommended).
- npm.
- MongoDB Atlas account or a local MongoDB server.

## Installation and execution

### 1. Extract the project

Open a terminal in the extracted `DeployTrack` folder.

### 2. Configure MongoDB and backend environment

Copy `backend/.env.example` to `backend/.env` and update:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, create a database user, allow your current IP address in Network Access, and copy the connection string. Replace the username and password placeholders. Do not commit `.env` files or database credentials.

### 3. Configure frontend environment (optional)

Copy `frontend/.env.example` to `frontend/.env`. The default API URL is `http://localhost:5000/api`.

### 4. Install dependencies

From the root project folder:

```bash
npm install
npm run install:all
```

### 5. Start the application

```bash
npm run dev
```

Open `http://localhost:5173`.

The backend runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` to verify the API is running.

### Run separately

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

## First use

1. Register an account from the registration page.
2. Sign in to open your workspace.
3. Create a project.
4. Create a deployment associated with that project.
5. Change its status from the Deployments page.
6. Report an issue against a deployment and update its status.
7. Return to the dashboard to see updated counts.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET, POST | `/api/projects` | List / create projects |
| PUT, DELETE | `/api/projects/:id` | Update / delete project |
| GET, POST | `/api/deployments` | List / create deployments |
| PUT, DELETE | `/api/deployments/:id` | Update / delete deployment |
| GET, POST | `/api/issues` | List / create issues |
| PUT, DELETE | `/api/issues/:id` | Update / delete issue |
| GET | `/api/dashboard` | Dashboard statistics |
| GET | `/api/health` | API health check |

All project, deployment, issue and dashboard endpoints require an `Authorization: Bearer <token>` header.

## Testing checklist

Run the app and verify each workflow manually. Use Postman for direct API testing.

- [ ] Register with valid details.
- [ ] Attempt registration with an existing email.
- [ ] Log in with a wrong password and verify the error.
- [ ] Log in successfully and open a protected page.
- [ ] Create, edit and delete a project.
- [ ] Create a deployment and update its status.
- [ ] Filter deployments by status.
- [ ] Report an issue and change its status.
- [ ] Verify dashboard counts update after creating records.
- [ ] Verify one user's records are not visible to another user.
- [ ] Verify API requests without a token return HTTP 401.

## Screenshots / demonstration

After running the application, capture your own screenshots and add them to a `screenshots/` folder. Suggested screenshots:
- Login / registration.
- Dashboard with sample records.
- Project list.
- Deployment list and status update.
- Issue management.

Add images here, for example:

```md
![DeployTrack dashboard](screenshots/dashboard.png)
```

You may record a short screen demonstration and add its public link here.

## Code0 usage experience (required by assessment)

The assessment requires the Code0 VS Code extension. Install it from:
https://marketplace.visualstudio.com/items?itemName=frigga.code0

**Important:** Complete this section with your actual Code0 interactions. Do not claim that Code0 was used for an activity unless you used it and verified the result.

Record 3–5 real activities using this format:

| Development activity | What I asked Code0 / how it helped | What I independently verified | Final outcome |
|---|---|---|---|
| [Activity 1] | [Actual prompt and suggestion] | [Your test] | [Actual result] |
| [Activity 2] | [Actual prompt and suggestion] | [Your test] | [Actual result] |
| [Activity 3] | [Actual prompt and suggestion] | [Your test] | [Actual result] |

Possible activities to document after performing them: React component creation, Express API implementation, Mongoose schema review, authentication validation, and debugging an actual error. Keep brief notes or screenshots of your real Code0 usage.

## Known limitations

- Deployment records are simulated; the application does not run real deployment pipelines.
- There is no role-based access control or team collaboration in this version.
- Password reset and email verification are not implemented.
- Automated test suites are not included; use the checklist and Postman to verify workflows.
- The app requires a configured and reachable MongoDB instance.

## Security notes

- Never commit `.env` files, MongoDB credentials or JWT secrets.
- Use a unique, long JWT secret in the deployed environment.
- Configure production CORS to allow only your deployed frontend domain.
- For a production deployment, consider secure, httpOnly cookies, automated tests, audit logging and stricter input validation.

## License

For assessment and educational use.
