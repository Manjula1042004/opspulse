<div align="center">

<img src="docs/banner.svg" width="100%" alt="OpsPulse: know your site is down before your users do">

<img src="https://img.shields.io/badge/React-0ea5e9?style=for-the-badge&logo=react&logoColor=white" alt="React"> <img src="https://img.shields.io/badge/Node.js-16a34a?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"> <img src="https://img.shields.io/badge/Express-334155?style=for-the-badge&logo=express&logoColor=white" alt="Express"> <img src="https://img.shields.io/badge/MongoDB-059669?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"> <img src="https://img.shields.io/badge/Socket.io-7c3aed?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.io"> <img src="https://img.shields.io/badge/Vite-9333ea?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">

**[✨ Features](#-features)** &nbsp;•&nbsp; **[📸 Screenshots](#-screenshots)** &nbsp;•&nbsp; **[🏗️ Architecture](#️-architecture)** &nbsp;•&nbsp; **[🚀 Setup](#-setup-and-run)** &nbsp;•&nbsp; **[🤖 Code0](#-ai-development-experience)**

</div>

OpsPulse is a website uptime monitor with incident management, built with the MERN stack.

> [!IMPORTANT]
> **The problem:** small teams and students often learn that their website is down only when users complain. OpsPulse checks each site on a schedule, opens an incident after repeated failures and tracks it until recovery.

<img src="docs/flow.svg" width="100%" alt="Check, confirm, incident, alert, recover">

<img src="docs/divider.svg" width="100%" alt="">

## ✨ Features

<table><tr><td width="33%" align="center"><h3>⚡</h3><b>Live dashboard</b><br><sub>Status changes appear without refreshing</sub></td><td width="33%" align="center"><h3>🔔</h3><b>Smart incidents</b><br><sub>Opens after 3 failures, resolves on recovery</sub></td><td width="33%" align="center"><h3>📈</h3><b>Uptime history</b><br><sub>24-hour and 7-day uptime with charts</sub></td></tr><tr><td width="33%" align="center"><h3>📝</h3><b>Incident workflow</b><br><sub>Open → Acknowledged → Resolved, with notes</sub></td><td width="33%" align="center"><h3>🌐</h3><b>Status page</b><br><sub>Public page that hides URLs and notes</sub></td><td width="33%" align="center"><h3>📣</h3><b>Team alerts</b><br><sub>In-app pop-ups, Discord or Slack</sub></td></tr><tr><td width="33%" align="center"><h3>🔐</h3><b>Secure login</b><br><sub>Email or Google, with rate limiting</sub></td><td width="33%" align="center"><h3>🛡️</h3><b>Safe checks</b><br><sub>Private addresses are blocked</sub></td><td width="33%" align="center"><h3>⌨️</h3><b>Quick search</b><br><sub>Press Ctrl+K to jump anywhere</sub></td></tr></table>

<details>
<summary><b>Full feature list</b></summary>

- Register and log in with email (JWT, bcrypt) or with Google
- Login rate limiting
- Add, edit, pause, resume and delete monitors
- Automatic check every minute, plus "Check now"
- Incident opened after 3 failures in a row, resolved automatically on recovery
- Incident workflow: Open → Acknowledged → Resolved, with notes
- 24-hour and 7-day uptime and a response-time chart
- Live dashboard updates (Socket.io)
- Public status page that hides URLs and notes
- Check interval of 1, 5 or 15 minutes per monitor
- Pop-up alerts in the app, plus Discord or Slack webhook alerts
- Uptime bars, search, status filter, success rate and average response time
- Home page, response-time trend, recent activity feed and `Ctrl+K` quick search
- CSV export of incidents
- Settings page, light and dark mode, mobile layout
- Input validation, central error handling and private-address blocking

</details>

<img src="docs/divider.svg" width="100%" alt="">

## 📸 Screenshots

Demo data is shown.

<table><tr><td width="50%" align="center"><img src="docs/dashboard.png" alt="Dashboard"><br><sub><b>Dashboard</b></sub></td><td width="50%" align="center"><img src="docs/monitor.png" alt="Monitor details"><br><sub><b>Monitor details</b></sub></td></tr><tr><td width="50%" align="center"><img src="docs/status.png" alt="Public status page"><br><sub><b>Public status page</b></sub></td><td width="50%" align="center"><img src="docs/login.png" alt="Login"><br><sub><b>Login</b></sub></td></tr></table>

<img src="docs/divider.svg" width="100%" alt="">

## 🧰 Technologies

| Layer | Tools |
|---|---|
| 🎨 Frontend | React, React Router, Vite |
| ⚙️ Backend | Node.js, Express, Socket.io, node-cron |
| 🗄️ Database | MongoDB with Mongoose |
| 🧪 Testing and CI | `node:test`, Supertest, GitHub Actions |

<img src="docs/divider.svg" width="100%" alt="">

## 🏗️ Architecture

```mermaid
flowchart LR
  UI[React app]:::ui -->|HTTP| R[Express routes]:::api --> C[Controllers]:::api --> M[Models]:::api --> DB[(MongoDB)]:::db
  S[Scheduler]:::job --> P[Pinger]:::job --> K[Checker]:::job --> I[Incidents]:::job --> M
  K -->|Socket.io changed| UI
  C -->|Socket.io changed| UI
  classDef ui fill:#0ea5e9,color:#fff,stroke:#0369a1
  classDef api fill:#6d28d9,color:#fff,stroke:#4c1d95
  classDef job fill:#d97706,color:#fff,stroke:#92400e
  classDef db fill:#059669,color:#fff,stroke:#065f46
```

<details>
<summary><b>Folder structure</b></summary>

```
backend/src
  config/       database connection
  routes/       URL to controller mapping
  controllers/  request validation and responses
  services/     checking, incidents, scheduling, real-time updates
  models/       Mongoose schemas
  middleware/   authentication and error handling
  utils/        URL safety check
frontend/src
  api/ components/ context/ hooks/ pages/ utils/
```

</details>

<img src="docs/divider.svg" width="100%" alt="">

## 🚀 Setup and run

### 1. Install

Requirements: Node.js 22 or later and a MongoDB database (Atlas free tier works).

```
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in your values. Then:

```
cd ../frontend
npm install
```

The frontend uses `http://localhost:5000` by default. To change it, copy `frontend/.env.example` to `frontend/.env`.

### 2. Run

Use two terminals:

```
cd backend
npm run dev
```

```
cd frontend
npm run dev
```

Open http://localhost:5173

To see an incident, add `https://httpbin.org/status/500` and click **Check now** three times.

<details>
<summary><b>Google sign-in (optional)</b></summary>

1. In [Google Cloud Console](https://console.cloud.google.com), create a project and configure the OAuth consent screen (External).
2. Create an OAuth client of type **Web application**.
3. Add `http://localhost` and `http://localhost:5173` as authorised JavaScript origins.
4. Put the client ID in `backend/.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`, then restart both.

</details>

<img src="docs/divider.svg" width="100%" alt="">

## 🧪 Testing

```
cd backend
npm test
```

Backend tests use a separate `opspulse_test` database, which is cleared on each run.

```
cd frontend
npm test
```

GitHub Actions runs both sets of tests and builds the frontend on every push.

<img src="docs/divider.svg" width="100%" alt="">

## 💡 Design decisions

- **Three failures before an incident:** avoids false alarms from one network glitch.
- **SSRF protection:** private and internal addresses are rejected, including after redirects.
- **Quick confirmation:** after a failure the site is rechecked in 1 minute, even on longer intervals.
- **Old results ignored:** a check that finishes after the URL changed is discarded.
- **One open incident per monitor:** enforced by a database index, not only by code.

<img src="docs/divider.svg" width="100%" alt="">

## ⚠️ Known limitations

> [!WARNING]
> - The address check and the request resolve DNS separately, so DNS rebinding is not fully prevented.
> - The scheduler runs inside the API process, so running several instances would duplicate checks.
> - Free hosting that sleeps will pause monitoring.
> - No email or SMS alerts, and no password reset.
> - Failed webhook alerts are not retried.
> - The dashboard runs one history query per monitor, which would need optimising for many monitors.
> - The login token is kept in browser local storage.
> - Deleting a monitor removes its data in separate steps, without a database transaction.
> - A pause request with a value that is not true or false is ignored instead of rejected.
> - Frontend tests cover only the formatting helpers.

<img src="docs/divider.svg" width="100%" alt="">

## 🤖 AI development experience

The initial code and UI design were generated with Claude (Anthropic). I set up the environment, ran the application, and used Code0 (CodeZero) to understand, review and test it. I did not accept its answers without checking them against the code, with Claude's help.

| # | Task given to Code0 | How it helped | What was checked | Outcome |
|---|---------------------|---------------|------------------|---------|
| 1 | Suggest a folder structure | Proposed backend and frontend folders and explained each one | Compared it with the project files. The project keeps `app.js` separate from `server.js` so tests can use the app | Folder layout matches the suggestion |
| 2 | Explain `services/checker.js` and list edge cases | Explained the check flow: three failures, recovery, no duplicate incidents, ignored old results | Compared each point with the code and the three-failure test | Helped me understand the core logic |
| 3 | Review `monitorController.js` for bugs and security | Reported five issues, including DNS rebinding and deletion without a transaction | Read the controller, model and error handler. Invalid `interval` values are already rejected by the database schema | Real gaps are listed under Known limitations |
| 4 | Suggest one missing API test | Proposed a pause and resume test and said resuming does not reset the status | The status is already reset when a monitor is paused, so that explanation was inaccurate | Did not treat it as a bug |
| 5 | Review `useLiveData.js` for extra requests and leaks | Pointed out duplicate reloads and updates from unfinished requests | Read the hook and where it is used | The hook now ignores out-of-date responses. Duplicate reloads remain |

<img src="docs/divider.svg" width="100%" alt="">
