import os
from pathlib import Path
from dotenv import load_dotenv
import requests

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env", override=True)

BASE_URL = os.getenv("API_URL", "http://localhost:3000/api")
ENDPOINT = f"{BASE_URL.rstrip('/')}/seasons"

SEASONS = [
   {
      "season_name": "2026 Championship Season",
      "season_year": 2026,
      "start_date": "2026-12-28",
      "end_date": "2027-01-09",
   },
   {
      "season_name": "2027 Spring Regatta",
      "season_year": 2027,
      "start_date": "2027-03-01",
      "end_date": "2027-03-16",
   },
   {
      "season_name": "2027 Mid-Year Cup",
      "season_year": 2027,
      "start_date": "2027-06-10",
      "end_date": "2027-06-25",
   },
   {
      "season_name": "2027 Championship Season",
      "season_year": 2027,
      "start_date": "2027-10-05",
      "end_date": "2027-10-20",
   },
]


def _extract_season_id(data: object) -> int | None:
   if not isinstance(data, dict):
      return None
   for container in (data, data.get("data"), data.get("season")):
      if isinstance(container, dict):
         for key in ("id", "season_id"):
               val = container.get(key)
               if val is not None:
                  return int(val)
   return None


def create_seasons() -> list[dict]:
   session = requests.Session()
   session.headers.update({
      "Content-Type": "application/json",
      "Accept": "application/json",
   })

   created_seasons: list[dict] = []
   for idx, payload in enumerate(SEASONS, start=1):
      try:
         response = session.post(ENDPOINT, json=payload, timeout=15)
         if response.status_code in (200, 201):
               body = response.json() if response.content else {}
               season_id = _extract_season_id(body)
               record = {**payload, "id": season_id}
               created_seasons.append(record)
               print(
                  f"[{idx}/{len(SEASONS)}] Created season (id={season_id}): "
                  f"{payload['season_name']} ({payload['start_date']} -> {payload['end_date']}, "
                  f"status {response.status_code})"
               )
         else:
               print(
                  f"[{idx}/{len(SEASONS)}] Failed ({response.status_code}) "
                  f"for {payload['season_name']}: {response.text}"
               )
      except requests.RequestException as exc:
         print(f"[{idx}/{len(SEASONS)}] Request error for {payload['season_name']}: {exc}")

   print(f"\nDone: {len(created_seasons)}/{len(SEASONS)} seasons created.")
   return created_seasons


if __name__ == "__main__":
   create_seasons()
    