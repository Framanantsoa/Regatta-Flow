import os
import random
from datetime import date, timedelta
import requests

BASE_URL = os.getenv("API_URL", "http://localhost:3000/api")
ENDPOINT = f"{BASE_URL.rstrip('/')}/crews"
SEASON_ID = int(os.getenv("SEASON_ID", "1"))
CATEGORY_ID = int(os.getenv("CATEGORY_ID", "1"))
TOTAL_CREWS = 16

GENDERS = ["MALE", "FEMALE"]
SPONSOR_GENDERS = [None, "MALE", "FEMALE"]

SKIPPER_NAMES = [
    "Patricia Lalao",
    "Toky Rakoto",
    "Hery Andriana",
    "Noro Razafy",
    "Miora Randria",
    "Fidy Rabe",
    "Lova Raharison",
    "Tiana Ramanantsoa",
    "Koto Ravelo",
    "Voary Rasolofo",
    "Mamy Rafalimanana",
    "Hasina Andriamampianina",
    "Faniry Rakotomalala",
    "Onja Ratsimbazafy",
    "Rindra Rajaonarison",
    "Zo Rabemananjara",
]

MEMBER_NAMES = [
    "Patrick Randria",
    "Rina Rasoa",
    "Solo Rakoto",
    "Bodo Ravelo",
    "Aina Razafy",
    "Lanto Raharison",
    "Tahina Rabe",
    "Malala Randrianarisoa",
    "Harena Andrianina",
    "Sitraka Rakotondrabe",
    "Vola Ramanandraibe",
    "Njaka Razafindrakoto",
]

SPONSOR_NAMES = [
    "Oceanic Logistics",
    "Mada Marine",
    "Nosy Be Freight",
    "Indian Ocean Chandlery",
    "Coral Reef Ventures",
    "Antsiranana Shipyard Co.",
    "Harbor Wind Supply",
    "Sailing Provisions Ltd.",
]


def random_birthday(start_year: int = 1978, end_year: int = 2003) -> str:
    start_date = date(start_year, 1, 1)
    end_date = date(end_year, 12, 31)
    delta_days = (end_date - start_date).days
    return (start_date + timedelta(days=random.randint(0, delta_days))).isoformat()


def build_crew_payload(index: int) -> dict:
    num = index + 1
    skipper_name = SKIPPER_NAMES[index]
    skipper_gender = GENDERS[index % len(GENDERS)]

    member_count = random.randint(2, 4)
    chosen_members = random.sample(MEMBER_NAMES, k=member_count)
    members = [
        {
            "member_name": name,
            "member_birthday": random_birthday(1985, 2005),
            "gender": random.choice(GENDERS),
        }
        for name in chosen_members
    ]

    sponsor_count = random.randint(1, 3)
    chosen_sponsors = random.sample(SPONSOR_NAMES, k=sponsor_count)
    sponsors = [
        {
            "sponsor_name": name,
            "gender": random.choice(SPONSOR_GENDERS),
            "spent_money": round(random.uniform(500.0, 5000.0), 2),
        }
        for name in chosen_sponsors
    ]

    return {
        "season_id": SEASON_ID,
        "skipper_name": skipper_name,
        "gender": skipper_gender,
        "birthday": random_birthday(1978, 2000),
        "club_name": f"Regatta Club {num:02d}",
        "ship_name": f"Lakana Spirit {num:02d}",
        "category_id": CATEGORY_ID,
        "ship_size": round(random.uniform(6.5, 14.0), 2),
        "members": members,
        "sponsors": sponsors,
    }


def create_crews() -> None:
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Accept": "application/json",
    })

    created_count = 0
    for i in range(TOTAL_CREWS):
        payload = build_crew_payload(i)
        try:
            response = session.post(ENDPOINT, json=payload, timeout=15)
            if response.status_code in (200, 201):
                created_count += 1
                print(
                    f"[{i + 1:02d}/{TOTAL_CREWS}] Created: "
                    f"{payload['club_name']} — {payload['ship_name']} "
                    f"(status {response.status_code})"
                )
            else:
                print(
                    f"[{i + 1:02d}/{TOTAL_CREWS}] Failed ({response.status_code}) "
                    f"for {payload['club_name']}: {response.text}"
                )
        except requests.RequestException as exc:
            print(f"[{i + 1:02d}/{TOTAL_CREWS}] Request error: {exc}")

    print(f"\nDone: {created_count}/{TOTAL_CREWS} crews created.")


if __name__ == "__main__":
    create_crews()
    