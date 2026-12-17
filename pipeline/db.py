import os
import requests
from dotenv import load_dotenv

load_dotenv()
URL = os.environ["SUPABASE_URL"].rstrip("/")
KEY = os.environ["SUPABASE_SERVICE_KEY"]
HEADERS = {"apikey": KEY, "Content-Type": "application/json"}


def fetch_new_wishes(limit=500):
    r = requests.get(
        f"{URL}/rest/v1/wishes",
        headers=HEADERS,
        params={"select": "*", "status": "eq.new", "order": "created_at.asc", "limit": limit},
        timeout=30,
    )
    r.raise_for_status()
    return r.json()


def update_wish(wish_id, fields):
    r = requests.patch(
        f"{URL}/rest/v1/wishes",
        headers={**HEADERS, "Prefer": "return=minimal"},
        params={"id": f"eq.{wish_id}"},
        json=fields,
        timeout=30,
    )
    r.raise_for_status()


def fetch_approved(limit=2000):
    r = requests.get(
        f"{URL}/rest/v1/wishes",
        headers=HEADERS,
        params={"select": "*", "status": "eq.approved", "order": "created_at.asc", "limit": limit},
        timeout=30,
    )
    r.raise_for_status()
    return r.json()


def fetch_offers(limit=5000):
    for cols in ("wish_ref,verified,offer_kind", "wish_ref,verified"):  # second form works before the column exists
        r = requests.get(
            f"{URL}/rest/v1/offers",
            headers=HEADERS,
            params={"select": cols, "limit": limit},
            timeout=30,
        )
        if r.ok:
            return r.json()
    r.raise_for_status()