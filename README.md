 # ML Experiment & Model Tracker

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application for logging, comparing, filtering, sorting, and managing machine learning training runs and model lifecycle statuses.

---

## Features

- **KPI Metrics Overview**: View live summary cards for Total Runs, Production Models, Best Accuracy, and Average Accuracy.
- **Log & Edit Experiments**: Record experiment name, model family, dataset, hyperparameters, accuracy (0–1), optional F1 score (0–1), lifecycle status, and notes with inline client-side and server-side validation.
- **Search, Filter & Sort**: Filter runs by status (`Baseline`, `Candidate`, `Production`, `Archived`), search across experiment name, model name, or dataset in real time, and sort runs by newest, highest accuracy, or highest F1 score.
- **Inline Status Promotion**: Switch any experiment's lifecycle stage directly from the table without opening the edit form.
- **Delete Runs**: Remove outdated experiments with confirmation prompts and instant dashboard updates.
- **Seed Data & API Verification Scripts**: Populate MongoDB with 4 realistic ML experiment records (`LogisticRegression`, `DecisionTree`, `RandomForest`, `XGBoost`) and verify all CRUD and validation paths with an automated Node.js test script.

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
│       │   ├── ExperimentTable.jsx # Search, status filter, sort dropdown, inline status switcher, actions
│       │   └── MetricsBar.jsx      # Summary KPI cards
│       ├── App.jsx                 # Dashboard layout and state coordination
│       ├── index.css               # Responsive styles and status badge themes
│       └── main.jsx                # React entry point
├── screenshots/                # Application screenshots for documentation
├── server/                     # Node.js + Express backend
│   ├── .env                        # Local environment variables (ignored by Git)
│   ├── .env.example                # Environment variable template
│   └── src/
│       ├── config/
│       │   └── db.js               # Mongoose connection setup
│       ├── controllers/
│       │   └── experimentController.js # CRUD, sorting, filtering & summary aggregation logic
│       ├── middleware/
│       │   └── errorHandler.js     # 404 handler and global JSON error formatter
│       ├── models/
│       │   └── Experiment.js       # Mongoose schema and validation rules
│       ├── routes/
│       │   └── experimentRoutes.js # REST endpoints under /api/experiments
│       ├── seed.js                 # Sample data seeder
│       ├── testApi.js              # Automated CRUD & validation test script
│       └── server.js               # Express app entry point
├── .gitignore
└── README.md
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check endpoint |
| `GET` | `/api/experiments` | List experiments (`?status=`, `?search=`, & `?sort=newest\|accuracy_desc\|f1_desc`) |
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

### Run Automated API Verification (Optional)

With the backend server running, execute the verification script from the project root to test `/api/health`, full CRUD operations, and `400` validation responses:

```bash
node server/src/testApi.js
```

---

## Known Limitations

- **No Authentication**: Built for single-user or local experimentation; there are no user accounts or role-based permissions.
- **Hardcoded Local API URL**: `client/src/api/experimentsApi.js` points directly to `http://localhost:5000/api` rather than a build-time environment variable.
- **Free-Text Hyperparameters**: Hyperparameters are stored as a single string rather than structured JSON key-value pairs.
- **No Pagination**: All matching experiments load in a single table view, which may become slower if thousands of runs are logged.

---

## Screenshots

### Dashboard Overview
![Dashboard Overview](./screenshots/dashboard.png)

### Form Validation
![Form Validation](./screenshots/form-validation.png)

---

## AI-Assisted Development with CodeZero (`frigga.code0`)

The Frigga Cloud **CodeZero (`frigga.code0`)** VS Code extension was used across four focused engineering tasks. Each plan was reviewed before applying edits, tested manually in the browser or terminal, and committed individually.

### 1. UI Layout Debugging — Clipped Action Buttons
- **How CodeZero helped:** Inspected `client/src/components/ExperimentTable.jsx` and `client/src/index.css` to pinpoint why the **Delete** button overflowed the right edge of the Experiment Runs card on standard laptop viewports, then proposed a targeted CSS adjustment.
- **Independent verification:** Refreshed `http://localhost:5173`, confirmed both **Edit** and **Delete** buttons fit cleanly inside the card without clipping, and tested deleting an experiment row end-to-end.
- **Outcome:** Resolved table action overflow cleanly in a dedicated commit (`Fix Experiment Runs table action button overflow`).

### 2. Full-Stack Feature Addition — Multi-Metric Sorting
- **How CodeZero helped:** Planned and wired query-based sorting (`newest`, `accuracy_desc`, `f1_desc`) across `server/src/controllers/experimentController.js`, `client/src/api/experimentsApi.js`, and a new **Sort By** dropdown in `client/src/components/ExperimentTable.jsx`.
- **Independent verification:** Switched between sort modes in the browser and confirmed rows reordered accurately (moving highest-accuracy runs to the top) while working alongside search and status filters.
- **Outcome:** Added server-backed multi-metric sorting integrated seamlessly into the existing table toolbar.

### 3. Validation & Error-Handling Hardening
- **How CodeZero helped:** Reviewed `server/src/models/Experiment.js` and `server/src/middleware/errorHandler.js` for edge cases including malformed JSON payloads, whitespace-only strings, invalid MongoDB ObjectIds, and out-of-range metric values.
- **Independent verification:** Tested invalid requests (including `GET /api/experiments/invalid123` and out-of-range metrics) via PowerShell and confirmed Express returned clean `400` JSON errors without crashing.
- **Outcome:** Improved backend resilience and ensured consistent JSON error responses across edge cases.

### 4. Automated API Testing & Request-Flow Walkthrough
- **How CodeZero helped:** Created `server/src/testApi.js` using Node's built-in `fetch` to verify `/api/health`, full CRUD (`POST`, `GET`, `PATCH`, `DELETE`), and an invalid accuracy (`1.5`) `400` validation check with automatic test-record cleanup, alongside a step-by-step trace from `ExperimentForm.jsx` to MongoDB.
- **Independent verification:** Ran `node server/src/testApi.js` against the local Express server, verified every assertion passed and cleaned up after itself, and reviewed the traced request lifecycle across React, Express, and Mongoose.
- **Outcome:** Added repeatable automated API regression checks and confirmed end-to-end architectural ownership.