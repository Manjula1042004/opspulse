# OpsPulse

A website uptime monitor with incident management, built with the MERN stack.

**Problem:** small teams and students often learn that their website is down only when users complain. OpsPulse checks each site every minute, opens an incident after repeated failures and tracks it until recovery.

## Features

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

## Technologies

React, React Router, Vite, Node.js, Express, MongoDB (Mongoose), Socket.io, node-cron, `node:test`, Supertest, GitHub Actions

## Architecture

```
React app  ──HTTP──▶  Express routes ─▶ controllers ─▶ models ─▶ MongoDB
    ▲                                        │
    └────────── Socket.io "changed" ◀── services (scheduler → pinger → checker → incidents)
```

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

## Setup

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

## Google sign-in (optional)

1. In [Google Cloud Console](https://console.cloud.google.com), create a project and configure the OAuth consent screen (External).
2. Create an OAuth client of type **Web application**.
3. Add `http://localhost` and `http://localhost:5173` as authorised JavaScript origins.
4. Put the client ID in `backend/.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`, then restart both.

## Run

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

## Test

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

## Screenshots

Demo data is shown.

![Login](docs/login.png)
![Dashboard](docs/dashboard.png)
![Monitor details](docs/monitor.png)
![Status page](docs/status.png)

## Design decisions

- **Three failures before an incident:** avoids false alarms from one network glitch.
- **SSRF protection:** private and internal addresses are rejected, including after redirects.
- **Quick confirmation:** after a failure the site is rechecked in 1 minute, even on longer intervals.
- **Old results ignored:** a check that finishes after the URL changed is discarded.
- **One open incident per monitor:** enforced by a database index, not only by code.

## Known limitations

- The address check and the request resolve DNS separately, so DNS rebinding is not fully prevented.
- The scheduler runs inside the API process, so running several instances would duplicate checks.
- Free hosting that sleeps will pause monitoring.
- No email or SMS alerts, and no password reset.
- Failed webhook alerts are not retried.
- The dashboard runs one history query per monitor, which would need optimising for many monitors.
- The login token is kept in browser local storage.
- Deleting a monitor removes its data in separate steps, without a database transaction.
- A pause request with a value that is not true or false is ignored instead of rejected.
- Frontend tests cover only the formatting helpers.

## AI development experience

The initial code and UI design were generated with Claude (Anthropic). I set up the environment, ran the application, and used Code0 (CodeZero) to understand, review and test it. I did not accept its answers without checking them against the code, with Claude's help.

| # | Task given to Code0 | How it helped | What was checked | Outcome |
|---|---------------------|---------------|------------------|---------|
| 1 | Suggest a folder structure | Proposed backend and frontend folders and explained each one | Compared it with the project files. The project keeps `app.js` separate from `server.js` so tests can use the app | Folder layout matches the suggestion |
| 2 | Explain `services/checker.js` and list edge cases | Explained the check flow: three failures, recovery, no duplicate incidents, ignored old results | Compared each point with the code and the three-failure test | Helped me understand the core logic |
| 3 | Review `monitorController.js` for bugs and security | Reported five issues, including DNS rebinding and deletion without a transaction | Read the controller, model and error handler. Invalid `interval` values are already rejected by the database schema | Real gaps are listed under Known limitations |
| 4 | Suggest one missing API test | Proposed a pause and resume test and said resuming does not reset the status | The status is already reset when a monitor is paused, so that explanation was inaccurate | Did not treat it as a bug |
| 5 | Review `useLiveData.js` for extra requests and leaks | Pointed out duplicate reloads and updates from unfinished requests | Read the hook and where it is used | The hook now ignores out-of-date responses. Duplicate reloads remain |
