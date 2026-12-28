import os
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo
import requests
from seed_seasons import _extract_season_id, create_seasons
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env", override=True)

BASE_URL = os.getenv("API_URL", "http://localhost:3000/api")
SEASONS_ENDPOINT = f"{BASE_URL.rstrip('/')}/seasons"
STAGES_ENDPOINT = f"{BASE_URL.rstrip('/')}/stages"

TIMEZONE_OFFSET = os.getenv("TIMEZONE_OFFSET", "+03:00")
TZ = ZoneInfo("Indian/Antananarivo")


def _extract_seasons_list(data: object) -> list[dict]:
    items: list[object] = []
    if isinstance(data, list):
        items = data
    elif isinstance(data, dict):
        container = data.get("data")
        if isinstance(container, dict) and isinstance(container.get("rows"), list):
            items = container["rows"]
        else:
            for key in ("rows", "data", "seasons", "items"):
                if isinstance(data.get(key), list):
                    items = data[key]
                    break

    normalized: list[dict] = []
    for item in items:
        if not isinstance(item, dict):
            continue
        season_id = _extract_season_id(item)
        start_date = item.get("start_date")
        end_date = item.get("end_date")
        if season_id is not None and start_date and end_date:
            normalized.append({
                "id": season_id,
                "season_name": item.get("season_name", f"Season {season_id}"),
                "start_date": str(start_date)[:10],
                "end_date": str(end_date)[:10],
            })

    normalized.sort(key=lambda s: (s["start_date"], s["id"]))
    return normalized


def fetch_seasons(session: requests.Session) -> list[dict]:
    try:
        response = session.get(SEASONS_ENDPOINT, timeout=15)
        if response.status_code == 200:
            seasons = _extract_seasons_list(response.json())
            if seasons:
                return seasons
    except requests.RequestException:
        pass

    created = create_seasons()
    return [s for s in created if s.get("id") is not None]


def _format_scheduled_at(day: date, clock: time) -> str:
    dt = datetime.combine(day, clock, tzinfo=TZ)
    return dt.isoformat()


def build_stages_for_season(season: dict) -> list[dict]:
    season_id = int(season["id"])
    start_day = date.fromisoformat(season["start_date"])
    end_day = date.fromisoformat(season["end_date"])

    heat_1_day = start_day + timedelta(days=2)
    heat_2_day = heat_1_day + timedelta(days=1)
    semifinal_day = heat_2_day + timedelta(days=3)
    final_day = semifinal_day + timedelta(days=2)

    stages = [
        {
            "stage_name": "Opening Heat #1",
            "stage_type": "HEAT",
            "scheduled_at": _format_scheduled_at(heat_1_day, time(9, 30)),
            "timezone_offset": TIMEZONE_OFFSET,
            "starting_port": 1,
            "finishing_port": 2,
            "season_id": season_id,
        },
        {
            "stage_name": "Coastal Heat #2",
            "stage_type": "HEAT",
            "scheduled_at": _format_scheduled_at(heat_2_day, time(9, 30)),
            "timezone_offset": TIMEZONE_OFFSET,
            "starting_port": 2,
            "finishing_port": 3,
            "season_id": season_id,
        },
        {
            "stage_name": "Championship Semifinal",
            "stage_type": "SEMIFINAL",
            "scheduled_at": _format_scheduled_at(semifinal_day, time(10, 0)),
            "timezone_offset": TIMEZONE_OFFSET,
            "starting_port": 1,
            "finishing_port": 4,
            "season_id": season_id,
        },
        {
            "stage_name": "Championship Final",
            "stage_type": "FINAL",
            "scheduled_at": _format_scheduled_at(final_day, time(11, 0)),
            "timezone_offset": TIMEZONE_OFFSET,
            "starting_port": 2,
            "finishing_port": 4,
            "season_id": season_id,
        },
    ]

    if final_day > end_day:
        print(
            f"Warning: season_id={season_id} ({season['season_name']}) final stage "
            f"({final_day.isoformat()}) exceeds end_date ({end_day.isoformat()})."
        )

    return stages


def create_stages() -> None:
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Accept": "application/json",
    })

    seasons = fetch_seasons(session)
    if not seasons:
        print("No seasons available to seed stages.")
        return

    total_created = 0
    total_planned = 0

    for season in seasons:
        stages = build_stages_for_season(season)
        total_planned += len(stages)
        created = 0

        for idx, payload in enumerate(stages, start=1):
            try:
                response = session.post(STAGES_ENDPOINT, json=payload, timeout=15)
                if response.status_code in (200, 201):
                    created += 1
                    total_created += 1
                    print(
                        f"[season {season['id']} | {idx}/{len(stages)}] Created ({payload['stage_type']}): "
                        f"{payload['stage_name']} @ {payload['scheduled_at']} "
                        f"(ports {payload['starting_port']} -> {payload['finishing_port']}, "
                        f"status {response.status_code})"
                    )
                else:
                    print(
                        f"[season {season['id']} | {idx}/{len(stages)}] Failed ({response.status_code}) "
                        f"for {payload['stage_name']}: {response.text}"
                    )
            except requests.RequestException as exc:
                print(
                    f"[season {season['id']} | {idx}/{len(stages)}] Request error "
                    f"for {payload['stage_name']}: {exc}"
                )

        print(f"Season {season['id']} ({season['season_name']}): {created}/{len(stages)} stages created.\n")

    print(f"Done: {total_created}/{total_planned} total stages created.")


if __name__ == "__main__":
    create_stages()
    