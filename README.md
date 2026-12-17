# ML Experiment & Model Tracker

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application for logging, comparing, filtering, and managing machine learning training runs and model lifecycle statuses.

---

## Features

- **KPI Metrics Overview**: View live summary cards for Total Runs, Production Models, Best Accuracy, and Average Accuracy.
- **Log & Edit Experiments**: Record experiment name, model family, dataset, hyperparameters, accuracy (0–1), optional F1 score (0–1), lifecycle status, and notes with inline client-side and server-side validation.
- **Search & Filter**: Filter runs by status (`Baseline`, `Candidate`, `Production`, `Archived`) and search across experiment name, model name, or dataset in real time.
- **Inline Status Promotion**: Switch any experiment's lifecycle stage directly from the table without opening the edit form.
- **Delete Runs**: Remove outdated experiments with confirmation prompts and instant dashboard updates.
- **Seed Data Script**: Populate MongoDB with 4 realistic ML experiment records (`LogisticRegression`, `DecisionTree`, `RandomForest`, `XGBoost`) for immediate testing.

---

## Technologies Used

- **Frontend**: React 19, Vite, Plain JavaScript, Modern CSS
- **Backend**: Node.js, Express.js, Mongoose, CORS, dotenv, nodemon (dev)
- **Database**: MongoDB (local instance via Mongoose ODM)

---

## Architecture Overview

```text
ml-experiment-tracker/
├── client/                     # React + Vite frontend
│   ├── index.html
│   └── src/
│       ├── api/
│       │   └── experimentsApi.js   # Centralized fetch client for http://localhost:5000/api
│       ├── components/
│       │   ├── ExperimentForm.jsx  # Create / edit form with 0-1 metric validation
│       │   ├── ExperimentTable.jsx # Search, status filter, inline status switcher, actions
│       │   └── MetricsBar.jsx      # Summary KPI cards
│       ├── App.jsx                 # Dashboard layout and state coordination
│       ├── index.css               # Responsive styles and status badge themes
│       └── main.jsx                # React entry point
├── server/                     # Node.js + Express backend
│   ├── .env                        # Local environment variables (ignored by Git)
│   ├── .env.example                # Environment variable template
│   └── src/
│       ├── config/
│       │   └── db.js               # Mongoose connection setup
│       ├── controllers/
│       │   └── experimentController.js # CRUD + summary aggregation logic
│       ├── middleware/
│       │   └── errorHandler.js     # 404 handler and global JSON error formatter
│       ├── models/
│       │   └── Experiment.js       # Mongoose schema and validation rules
│       ├── routes/
│       │   └── experimentRoutes.js # REST endpoints under /api/experiments
│       ├── seed.js                 # Sample data seeder
│       └── server.js               # Express app entry point
├── .gitignore
└── README.md
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check endpoint |
| `GET` | `/api/experiments` | List experiments (`?status=` & `?search=`, newest first) |
| `GET` | `/api/experiments/summary` | Aggregate KPI metrics across all runs |
| `GET` | `/api/experiments/:id` | Fetch a single experiment by ID |
| `POST` | `/api/experiments` | Create a new experiment |
| `PATCH` | `/api/experiments/:id` | Update experiment fields or status |
| `DELETE` | `/api/experiments/:id` | Delete an experiment |

---

## Setup & Installation

### Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB Server running locally on `127.0.0.1:27017`

### 1. Configure Backend

```bash
cd server
npm install
```

Ensure `server/.env` exists (copy from `server/.env.example` if needed):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ml_experiment_tracker
```

### 2. Seed Sample Data (Optional)

```bash
cd server
node src/seed.js
```

### 3. Configure Frontend

```bash
cd client
npm install
```

---

## Instructions to Run

Start the backend server and frontend dev server in two separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**

```bash
cd server
npm run dev
```

*(Use `npm start` for production mode without nodemon.)*

**Terminal 2 — React Frontend (`http://localhost:5173`):**

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser to use the dashboard.

---

## Known Limitations

- **No Authentication**: Built for single-user or local experimentation; there are no user accounts or role-based permissions.
- **Hardcoded Local API URL**: `client/src/api/experimentsApi.js` points directly to `http://localhost:5000/api` rather than a build-time environment variable.
- **Free-Text Hyperparameters**: Hyperparameters are stored as a single string rather than structured JSON key-value pairs.
- **No Pagination**: All matching experiments load in a single table view, which may become slower if thousands of runs are logged.

---

## Screenshots

*Placeholder: Add screenshots of the dashboard, KPI metrics bar, experiment creation form, and filtered table view here.*

```markdown
![Dashboard Overview](./docs/screenshots/dashboard.png)
```

---

## Code0 AI Development Tasks

*Placeholder: Track upcoming Code0 AI-assisted tasks, prompts, and feature iterations here.*

- [ ] Add structured JSON hyperparameter editor and diff comparison view
- [ ] Support CSV export for experiment comparison reports
- [ ] Add unit and integration tests for API controllers and React components
