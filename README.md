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
- **Actual Stats:** Season KPIs, total points, and top-3 finish rates computed via parameterized SQL in `StatService` (for TiDB Cloud and MySQL compatibility without stored procedures).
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
| **Database** | MySQL (`8.4`) / MariaDB (`10`) in Docker / TiDB Cloud |
| **Data Seeding** | Python (`requests`, optional `python-dotenv`) — sends HTTP requests to the Node.js REST API |
| **Deployment** | Docker Compose (Nginx + Node + MariaDB), or Netlify (Frontend), Render (Express API), TiDB Cloud (MySQL) |

---

## Runtime & Environment Requirements

- **Node.js:** `>= 22.x`
- **Package Manager:** `npm >= 10.x`
- **Database:** MySQL `8.4` or MariaDB `10` (Docker Compose) or TiDB Cloud
- **Docker (Optional, containerized setup):** Docker Engine & Docker Compose (`docker compose` v2)
- **Python (Optional, seeding only):** Python `>= 3.11` with `requests`

---

## Gemini API Key Setup (AI Assistant)

1. Go to **Google AI Studio** (`https://aistudio.google.com/apikey`) and create a Gemini API key.
2. Add it to `.env` in the backend root directory (or root `.env` when using Docker Compose):

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

---

## Running with Docker Compose

### Prerequisites
- Docker Engine and Docker Compose (`docker compose` v2; or `docker-compose` v1)
- Lockfiles present (`package-lock.json`) if your Dockerfiles use `npm ci`
- Optional for seeding: Python `>= 3.11` with `requests` (and `python-dotenv` if loading `.env` inside scripts)

### 1. Configure Environment Variables
Copy the example env file at the repository root and fill in your secrets (never commit `.env`):

```bash
cp .env.example .env
```

Set at least:
- `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`
- `DB_HOST=mysql`, `DB_PORT=3306`, `DB_NAME=regattaflow`, `DB_USER`, `DB_PASSWORD`, `DB_SSL=false`
- `GEMINI_API_KEY` (for the RegattaFlow AI Assistant)
- `VITE_API_URL=/api` (if building the frontend with a custom API base)

### 2. Optional: Configure Local Hostname
To browse via `regatta.local` instead of `localhost`:
- Map `127.0.0.1 regatta.local` in your host's `/etc/hosts` file (Linux/macOS) or `C:\Windows\System32\drivers\etc\hosts` (Windows).
- Ensure `server_name` in `frontend/nginx/default.conf` matches (`regatta.local`), and keep SPA fallback routed to `/index.html` (`try_files $uri /index.html;`) so client routes don't collide with static folders.

### 3. Validate, Build, and Start
From the project root (where `docker-compose.yml` lives):

```bash
docker compose config --quiet
docker compose up -d --build
```

Check container health and startup logs:

```bash
docker compose ps
docker compose logs -f backend
```

### 4. Access the Services
- **Frontend (Nginx):** `http://localhost:5100` (or `http://regatta.local:5100`)
- **Backend API:** `http://localhost:3000` (also proxied under `/api/` via Nginx)
- **Database (host port):** `localhost:3307` -> container `3306` (internal hostname: `mysql`)

### 5. Optional: Seed Data via Python
With the backend running:

```bash
cd data-seeder
# Activate your venv, then ensure API_URL points to http://localhost:3000/api
python seed_seasons.py
python seed_crews.py
python seed_stages.py
```

### 6. Stop, Rebuild, or Reset Data
- **Stop (keep DB volume):** `docker compose down`
- **Rebuild after code/Dockerfile edits:** `docker compose up -d --build`
- **Wipe DB volume & re-run `./DB` init scripts:** `docker compose down -v && docker compose up -d --build`
