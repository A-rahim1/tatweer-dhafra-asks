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


def ask_gemini(prompt, models=BULK_MODELS, tries_per_model=2, timeout=25):
    """Return (text, model_used). Retries busy models, then falls back to the next."""
    last_problem = "no attempt made"
    for model in models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for attempt in range(tries_per_model):
            try:
                resp = requests.post(
                    url,
                    headers={"x-goog-api-key": KEY, "Content-Type": "application/json"},
                    json={"contents": [{"parts": [{"text": prompt}]}]},
                    timeout=timeout,
                )
            except requests.exceptions.RequestException as err:
                # Timeout or connection problem: treat like "busy"
                last_problem = f"{model}: {type(err).__name__}"
                print(f"  {last_problem}, retrying...")
                time.sleep(2 * (attempt + 1))
                continue

            if resp.status_code == 200:
                parts = resp.json()["candidates"][0]["content"]["parts"]
                return "".join(p.get("text", "") for p in parts), model
            if resp.status_code == 404:
                last_problem = f"{model}: model name not found"
                print(f"  {last_problem}")
                break  # try the next model
            if resp.status_code in RETRY_CODES:
                last_problem = f"{model}: HTTP {resp.status_code}"
                print(f"  {last_problem}, retrying...")
                time.sleep(2 * (2 ** attempt))
                continue
            resp.raise_for_status()  # other errors (bad key, etc.): stop and show them
    raise RuntimeError(f"All models failed. Last problem: {last_problem}")