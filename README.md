# CivicPulse

**See a problem. Report it. Track it. Get it fixed.**

A community civic-issue reporting platform. Residents report problems
(potholes, broken streetlights, garbage, water leaks, flooding, etc.) with a
photo and description. The system automatically classifies the issue,
assigns a priority and department, plots it on a live map, and lets nearby
residents confirm they're affected too — so the most-impactful issues rise
to the top. Authorities get a dashboard to triage and resolve reports.

Built for **Hack Devengers 1.0**.

---

## Tech stack

- **Frontend:** React + Vite + Tailwind CSS v4, React Router, Leaflet
  (OpenStreetMap — no API key needed), Axios, Lucide icons
- **Backend:** Node.js + Express + SQLite (via `better-sqlite3`) + Multer
  for photo uploads
- **"AI" classification:** a keyword-weighted rule engine
  (`backend/classify.js`) that reads the free-text description and returns
  a category, department, priority, and suggested action — the exact same
  response shape a real LLM call would return, so it's a clean drop-in
  point if you want to wire up a real model later (see the note at the
  bottom of that file).

No paid API keys are required to run this — it works completely offline
except for map tiles, which load from OpenStreetMap.

---

## Project structure

```
civicpulse/
├── backend/
│   ├── server.js       # Express API
│   ├── db.js            # SQLite schema + connection
│   ├── classify.js      # Rule-based issue classifier
│   └── uploads/          # Uploaded photos land here
└── frontend/
    └── src/
        ├── pages/         # Home, ReportIssue, MyReports, Dashboard, IssueDetail
        ├── components/    # Navbar, MapView, IssueCard, badges, etc.
        └── api.js         # Backend client + shared constants
```

---

## Running it locally

You need **Node.js 18+** installed.

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

This starts the API at `http://localhost:4000` and creates a local
`civicpulse.db` SQLite file on first run (already gitignored — nothing to
configure).

### 2. Start the frontend (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```

This starts the app at `http://localhost:5173`. It's already configured
(via `.env`) to talk to the backend at `http://localhost:4000`.

Open `http://localhost:5173` in your browser — on your phone too, if it's
on the same Wi-Fi, using your laptop's local IP instead of `localhost`.

### 3. Try the flow

1. Go to **Report an Issue**, take/upload a photo, describe a problem
   (e.g. "large pothole near the main road"), auto-detect or type a
   location, and submit.
2. You'll see the AI analysis: category, priority, department, suggested
   action.
3. Check **My Reports** to see your ticket and its status.
4. Check the **Authority Dashboard** to see all reports, filter them, and
   change status (Open → In Progress → Resolved).
5. Click into an issue's detail page and try **"I'm affected too"** — the
   affected count goes up (won't double-count from the same browser).
6. Back on **Home**, see the live community map with colour-coded markers.

---

## Deploying

- **Frontend:** deploy the `frontend` folder to Vercel/Netlify. Set the
  `VITE_API_URL` environment variable to your deployed backend URL.
- **Backend:** deploy `backend` to any Node host (Render, Railway, Fly.io,
  a VPS). SQLite is file-based, so pick a host with persistent disk, or
  swap `better-sqlite3` for a hosted Postgres/Supabase instance for a
  production deployment.

---

## Notes for the hackathon demo

- The classifier is fully deterministic and instant — no external API
  latency, no API keys, no rate limits, so it's safe to demo live without
  worrying about network access.
- If you *do* want to swap in a real LLM call (OpenAI/Anthropic), the only
  file to touch is `backend/classify.js` — replace the body of
  `classifyWithAI()` with your API call, keeping the same return shape
  (`{ title, category, categoryId, department, priority, suggestedAction }`).
- Ticket IDs follow the format `FL-1001`, `FL-1002`, ... auto-incrementing.
- Map defaults to Hyderabad coordinates if no issues have a location yet —
  change the `center` prop in `MapView` usage in `Home.jsx` if you want a
  different default city.
