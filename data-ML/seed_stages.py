import os
import requests

BASE_URL = os.getenv("API_URL", "http://localhost:3000/api")
ENDPOINT = f"{BASE_URL.rstrip('/')}/stages"
SEASON_ID = int(os.getenv("SEASON_ID", "1"))

STAGES = [
    {
        "stage_name": "Opening Heat #1",
        "stage_type": "HEAT",
        "scheduled_at": "2026-12-15T09:30:00+03:00",
        "timezone_offset": "+03:00",
        "starting_port": 1,
        "finishing_port": 2,
        "season_id": SEASON_ID,
    },
    {
        "stage_name": "Coastal Heat #2",
        "stage_type": "HEAT",
        "scheduled_at": "2026-12-16T09:30:00+03:00",
        "timezone_offset": "+03:00",
        "starting_port": 2,
        "finishing_port": 3,
        "season_id": SEASON_ID,
    },
    {
        "stage_name": "Championship Semifinal",
        "stage_type": "SEMIFINAL",
        "scheduled_at": "2026-12-18T10:00:00+03:00",
        "timezone_offset": "+03:00",
        "starting_port": 1,
        "finishing_port": 4,
        "season_id": SEASON_ID,
    },
    {
        "stage_name": "Championship Final",
        "stage_type": "FINAL",
        "scheduled_at": "2026-12-20T11:00:00+03:00",
        "timezone_offset": "+03:00",
        "starting_port": 2,
        "finishing_port": 4,
        "season_id": SEASON_ID,
    },
]


def create_stages() -> None:
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Accept": "application/json",
    })

    created = 0
    for idx, payload in enumerate(STAGES, start=1):
        try:
            response = session.post(ENDPOINT, json=payload, timeout=15)
            if response.status_code in (200, 201):
                created += 1
                print(
                    f"[{idx}/{len(STAGES)}] Created ({payload['stage_type']}): "
                    f"{payload['stage_name']} "
                    f"(ports {payload['starting_port']} -> {payload['finishing_port']}, "
                    f"status {response.status_code})"
                )
            else:
                print(
                    f"[{idx}/{len(STAGES)}] Failed ({response.status_code}) "
                    f"for {payload['stage_name']}: {response.text}"
                )
        except requests.RequestException as exc:
            print(f"[{idx}/{len(STAGES)}] Request error for {payload['stage_name']}: {exc}")

    print(f"\nDone: {created}/{len(STAGES)} stages created for season_id={SEASON_ID}.")


if __name__ == "__main__":
    create_stages()
    