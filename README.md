# TaskFlow – MERN Task Manager

A full-stack task management application built with MongoDB, Express.js, React.js and Node.js. It helps users create, view, update, search, filter and delete tasks.

## Features

- User registration and login.
- Secure password hashing using bcrypt.
- JWT authentication using HTTP-only cookies.
- Users can access only their own tasks.
- Create tasks with title, description, status and optional due date.
- View tasks saved in MongoDB.
- Edit and delete tasks.
- Change task status: Pending, In Progress or Completed.
- Search tasks by title and filter by status.
- Server-side validation, API error handling and responsive UI.
- CSRF protection for state-changing requests.

## Technologies

- React 18 and Vite
- Node.js and Express.js
- MongoDB and Mongoose
- JWT and bcrypt
- CSS and Fetch API
- Git and GitHub

## Architecture

- `frontend/`: React user interface.
- `backend/config/`: MongoDB connection.
- `backend/middleware/`: Auth, validation, error handling, and CSRF middleware.
- `backend/models/`: Mongoose database schemas.
- `backend/routes/`: REST API endpoints and request handling.
- `backend/tests/`: Automated backend test suite.
- `backend/server.js`: Express application setup and middleware.
- `screenshots/`: Application UI screenshots (`login.png`, `register.png`, `dash.png`).

## Prerequisites

- Node.js 20.19.0 or later and npm.
- MongoDB local server or MongoDB Atlas connection string.
- VS Code.

## Setup and Run

### 1. Backend

Open a terminal in the project root:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskmanager
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-at-least-32-random-characters
COOKIE_SAME_SITE=lax
```

Set `JWT_SECRET` to a unique, random secret of at least 32 characters. Keep `.env` private and never commit real secrets.

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

Check `http://localhost:5000/api/health`.

### 2. Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file if you want to configure the API URL. The default is:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/auth/csrf` | Get a CSRF token |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current signed-in user |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/tasks` | List the user's tasks |
| GET | `/api/tasks/:id` | Get a specific task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/health` | API health check |

Task endpoints require authentication. Users can access only tasks associated with their authenticated user ID.

The API stores JWTs in HTTP-only cookies and uses CSRF protection for state-changing requests.

For production, configure HTTPS, secure cookies, credentialed CORS and appropriate cookie settings (`COOKIE_SAME_SITE` and `CLIENT_ORIGIN` must match your deployment setup).

## Testing

Run the backend tests:

```bash
npm test --prefix backend
```

Build the frontend:

```bash
npm run build --prefix frontend
```

Check backend production dependencies:

```bash
npm audit --omit=dev --prefix backend
```

The backend automated tests passed 5 out of 5 tests.

Manual testing included:

- User registration and login.
- Creating tasks.
- Editing tasks.
- Deleting tasks.
- Searching tasks.
- Filtering tasks by status.
- Verifying that two users can access only their own tasks.

The frontend production build also completed successfully.

## Known Limitations

- No pagination.
- No login rate limiting.
- No email verification or password reset.
- Logout clears the browser cookie but does not revoke a copied JWT before its expiry.
- Production deployment requires proper security and environment configuration.

## Code0 AI Development Experience

I used the Code0 VS Code extension to understand, review and improve the application.

### 1. Project Architecture Analysis

**Activity:** Asked Code0 to analyse the MERN project architecture.

**How it helped:** Explained how the React frontend communicates with Express APIs and how the backend interacts with MongoDB.

**My verification:** Reviewed the frontend and backend files and traced the request flow.

**Outcome:** Understood the complete application architecture and data flow.

### 2. Frontend Task Creation Analysis

**Activity:** Asked Code0 to explain the Add Task functionality.

**How it helped:** Identified the task form, submit handler and API request flow in the React application.

**My verification:** Ran the application and created a task through the UI.

**Outcome:** Successfully created and displayed a task.

### 3. Backend API and Database Analysis

**Activity:** Asked Code0 to analyse the task model and REST API routes.

**How it helped:** Explained the Mongoose schema and GET, POST, PUT and DELETE operations.

**My verification:** Tested task creation, viewing, editing and deletion through the application.

**Outcome:** Understood how task data is validated and stored in MongoDB.

### 4. Validation and Security Review

**Activity:** Asked Code0 to review application validation and security.

**How it helped:** Identified areas for improvement, including authentication, task ownership and request validation.

**My verification:** Reviewed the suggested changes and ran the backend automated tests.

**Outcome:** Improved the application's authentication and task ownership implementation.

### 5. JWT Authentication Implementation

**Activity:** Used Code0 to help implement JWT authentication and user-specific task access.

**How it helped:** Assisted with registration, login, authentication middleware and associating tasks with authenticated users.

**My verification:** Registered two accounts, created separate tasks and checked that each account displayed only its own tasks. Also ran the backend tests.

**Outcome:** Successfully verified user-specific task isolation. All five backend automated tests passed.

## Screenshots

### Login Page
![Login](https://raw.githubusercontent.com/anju4903/anju-task-project/main/screenshots/login.png)

### Registration Page
![Register](https://raw.githubusercontent.com/anju4903/anju-task-project/main/screenshots/registerpage.png)

### TaskFlow Dashboard
![Dashboard](https://raw.githubusercontent.com/anju4903/anju-task-project/main/screenshots/dash.png)
## Submission

**GitHub Repository:** https://github.com/anju4903/anju-task-project

This repository contains the application source code, setup instructions, testing information and screenshots.


