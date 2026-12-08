import os
import time
import requests
from dotenv import load_dotenv

load_dotenv()
KEY = os.environ["GEMINI_API_KEY"]

# Fast, cheap models first. Change names here only if a model is renamed.
BULK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-4-hydrogen",
    "gemini-3.8-flash",
]
# For writing launch kits: best model first, then fall back.
QUALITY_MODELS = [
    "gemini-3.8-flash",
    "gemini-4-hydrogen",
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash-lite",
]

RETRY_CODES = {429, 500, 503}


def ask_gemini(prompt, models=BULK_MODELS, tries_per_model=2, timeout=25, json_mode=False):
    """Return (text, model_used). Retries busy models, then falls back to the next."""
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    if json_mode:
        payload["generationConfig"] = {"responseMimeType": "application/json", "temperature": 0.2}

    last_problem = "no attempt made"
    for model in models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for attempt in range(tries_per_model):
            try:
                resp = requests.post(
                    url,
                    headers={"x-goog-api-key": KEY, "Content-Type": "application/json"},
                    json=payload,
                    timeout=timeout,
                )
            except requests.exceptions.RequestException as err:
                last_problem = f"{model}: {type(err).__name__}"
                print(f"  {last_problem}, retrying...")
                time.sleep(2 * (attempt + 1))
                continue

            if resp.status_code == 200:
                parts = resp.json()["candidates"][0]["content"]["parts"]
                return "".join(p.get("text", "") for p in parts), model
            if resp.status_code in (400, 404):
                last_problem = f"{model}: HTTP {resp.status_code} {resp.text[:150]}"
                print(f"  {last_problem}")
                break  # this model cannot handle the request, try the next one
            if resp.status_code in RETRY_CODES:
                last_problem = f"{model}: HTTP {resp.status_code}"
                print(f"  {last_problem}, retrying...")
                time.sleep(2 * (2 ** attempt))
                continue
            resp.raise_for_status()  # other errors (for example 403): stop and show them
    raise RuntimeError(f"All models failed. Last problem: {last_problem}")