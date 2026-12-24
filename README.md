# RegattaFlow

**RegattaFlow** manages regatta seasons, stages, ports, clubs, crews, ships, sponsors, live standings, and a championship AI assistant.

---

## Application Modules

### 1. Seasons, Stages & Port Courses
- **Seasons:** Manage upcoming, active, completed, and archived seasons with edit protection on finished ones.
- **Stages:** Schedule up to 2 heats, 1 semifinal, and 1 final per season within date bounds.
- **Ports:** Track departure/arrival ports and nautical mile distances.

### 2. Clubs, Crews, Ships & Sponsors
- **Rosters:** Skipper profiles, club links, and season-specific crews.
- **Ships:** Vessels linked to clubs, categories, and dimensions.
- **Sponsors & Search:** Per-season funding records with instant search across clubs, boats, skippers, sponsors, and crews.

### 3. Standings, Timing & Automated Points
- **Results:** Record status (`FINISHED`, `DNF`, `DNS`, `DSQ`) and elapsed time to the millisecond.
- **Points:** Auto-rank finishers by elapsed time and assign championship points.
- **Qualification:** Top 5 per heat advance to the semifinal; top 7 semifinalists advance to the final.

### 4. Statistics & Projections
- **Actual Stats:** Season KPIs, total points, and top-3 finish rates from stored procedures.
- **SQL Forecast:** Projected rankings and podium likelihoods computed directly from current standings.

### 5. RegattaFlow AI Assistant
- **Live Data:** Answer questions about standings, stages, seasons, ports, crews, points, and qualification.
- **Scoped Chat:** Built-in chat widget focused strictly on RegattaFlow data.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, Axios, Bulma, Heroicons |
| **Backend API** | Node.js, Express, Sequelize, `yup`, `@google/genai` |
| **Database** | MySQL (`8.4`) |
| **Data Seeding** | Python (`requests`) — sends HTTP requests to the Node.js REST API |
| **Deployment** | Netlify (Frontend), Render (Express API), TiDB Cloud (MySQL) |

---

## Runtime & Environment Requirements

- **Node.js:** `>= 22.x`
- **Package Manager:** `npm >= 10.x`
- **Database:** MySQL `8.4`
- **Python (Optional, seeding only):** Python `>= 3.11` with `requests`

---

## Gemini API Key Setup (AI Assistant)

1. Go to **Google AI Studio** (`https://aistudio.google.com/apikey`) and create a Gemini API key.
2. Add it to `.env` in the backend root directory:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   