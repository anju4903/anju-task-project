# TaskFlow – MERN Task Manager

A full-stack task management application built with MongoDB, Express.js, React.js and Node.js. It helps users create, view, update, search, filter and delete tasks.

## Features
- Create tasks with title, description, status and optional due date.
- View tasks saved in MongoDB.
- Edit and delete tasks.
- Change task status: Pending, In Progress or Completed.
- Search tasks by title and filter by status.
- Server-side validation, API error handling and responsive UI.

## Technologies
- React 18 and Vite
- Node.js and Express
- MongoDB and Mongoose
- CSS, Fetch API

## Architecture
- `frontend/`: React user interface.
- `backend/models/`: Mongoose task schema.
- `backend/routes/`: REST API endpoints and request handling.
- `backend/config/`: MongoDB connection.
- `backend/server.js`: Express app setup and error middleware.

## Prerequisites
- Node.js 18 or later and npm
- MongoDB local server, or a MongoDB Atlas connection string
- VS Code

## Setup and run

### 1. Backend
Open a terminal in the project root:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskmanager
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 2. Frontend
Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if you want to configure the API URL. Default is `http://localhost:5000/api`.

Start React:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks; supports `search` and `status` query parameters |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/health` | API health check |

Example POST body:

```json
{
  "title": "Prepare project demo",
  "description": "Test the main workflows",
  "status": "Pending",
  "dueDate": null
}
```

## Testing checklist
Manually verify these workflows before submission:
1. Create a task with a valid title.
2. Try submitting an empty or one-character title and confirm validation.
3. Edit a task and refresh the browser to confirm persistence.
4. Change status and verify the new status is saved.
5. Search by part of a title and filter by each status.
6. Delete a task and confirm it disappears.
7. Stop MongoDB or the backend and verify the UI displays an error.

## Known limitations
- No user authentication or role-based access.
- No pagination or task ownership.
- This assessment version is intended for local development; configure production CORS, secrets and hosting before public deployment.
- Dates are stored as MongoDB dates; timezone display may vary by browser.

## Code0 AI development experience
**Complete this section truthfully after using the Code0 VS Code extension. Do not claim activities you did not perform.** Record 3–5 real examples in this format:

1. **Activity:** [What you asked Code0 to help with]
   **How it helped:** [Summary of suggestions]
   **My verification:** [How you checked the code, API response or database]
   **Outcome:** [What worked or what you changed]

2. **Activity:** [e.g. understanding the task schema]
   **How it helped:** [...]
   **My verification:** [...]
   **Outcome:** [...]

3. **Activity:** [e.g. debugging a frontend/API issue]
   **How it helped:** [...]
   **My verification:** [...]
   **Outcome:** [...]

## Screenshots / demo
Add your own screenshots after running the application. Example:
- `docs/dashboard.png`
- `docs/create-task.png`

## Submission
Push this project to a **public GitHub repository** and add its URL to your internship submission email. Do not upload `.env` files or database credentials.
