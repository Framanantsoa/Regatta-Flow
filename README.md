# RegattaFlow

**RegattaFlow** is a web application for managing regatta seasons, race stages, port courses, clubs, crews, ships, sponsors, live race standings, qualification rules, and an AI assistant connected to live championship data.

---

## Application Modules

### 1. Seasons, Stages & Port Courses
Organizes multi-stage championships, race calendars, and port-to-port courses.
- **Season Management:** Manage upcoming, active, completed, and archived seasons while protecting finished seasons from accidental edits.
- **Stage Structuring:** Schedule qualifying heats, semifinals, and finals within each season's dates and format limits (up to 2 heats, 1 semifinal, and 1 final per season).
- **Ports & Distances:** Maintain regatta ports and track nautical mile distances between departure and arrival ports.

### 2. Clubs, Crews, Ships & Sponsors
Centralizes teams, vessels, rosters, and sponsorships across seasons.
- **Skippers & Crew Rosters:** Store skipper profiles, club affiliations, and season-specific crew member rosters.
- **Ships & Categories:** Link boats to their clubs and vessel categories along with boat dimensions.
- **Sponsors & Quick Search:** Record sponsors and funding contributions per boat and season, with instant name search across clubs, boats, skippers, sponsors, and crew members.

### 3. Standings, Timing & Automated Points
Records race outcomes, calculates points, and manages stage advancement.
- **Race Result Entry:** Record finish statuses (Finished, Did Not Finish, Did Not Start, Disqualified) and exact elapsed times down to the millisecond.
- **Automated Point Calculation:** Rank finishers automatically by elapsed time and assign championship points.
- **Qualification & Progression:** Automatically determine which boats qualify for the next stage—unassigned boats for heats, the top 5 finishers per heat for the semifinal, and the top 7 semifinalists for the final.

### 4. RegattaFlow AI Assistant
Provides a built-in conversational assistant focused strictly on RegattaFlow data and rules.
- **Live Data Answers:** Look up standings, stages, seasons, ports, distances, crews, points, and qualified boats directly through natural conversation.
- **App-Focused Scope:** Stays strictly focused on RegattaFlow competitions and records while declining unrelated topics.
- **Interactive Chat Window:** Accessible from any page with live status indicators while the assistant searches and writes responses.

### 5. Race Prediction & Analytics
Provides lightweight pre-race predictive insights before events start.
- **Historical Performance Analysis:** Uses past placements, average points, crew continuity, and club form to estimate race outcomes.
- **Win & Podium Probabilities:** Displays pre-race win and podium likelihoods directly inside the application.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, Axios, Bulma, Heroicons |
| **Backend API** | Node.js, Express, Sequelize, `yup`, `@google/genai`, `onnxruntime-node` |
| **Database** | MySQL (`8.4`) |
| **ML Pipeline (Offline)** | Python, `scikit-learn`, `pandas`, `skl2onnx` / `onnx` |
| **Deployment** | Netlify (Frontend), Render (Express API + ONNX inference), TiDB-Cloud (MySQL host) |

---

## Runtime & Environment Requirements

- **Node.js:** `>= 22.x`
- **Package Manager:** `npm >= 10.x`
- **Database:** MySQL `8.4`
- **Python (Not required on production server):** Python `>= 3.11` with a virtual environment (`.venv`)

---

## Gemini API Key Setup (AI Assistant)

1. Go to **Google AI Studio** (`https://aistudio.google.com/apikey`) and create a Gemini API key.
2. Create or open `.env` in the backend root directory and paste your key:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   