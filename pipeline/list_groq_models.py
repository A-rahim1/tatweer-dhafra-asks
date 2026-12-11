import os
import requests
from dotenv import load_dotenv

load_dotenv()
key = os.environ.get("GROQ_API_KEY", "")
print("Key set:", bool(key), "| starts with:", key[:4])

r = requests.get("https://api.groq.com/openai/v1/models",
                 headers={"Authorization": f"Bearer {key}"}, timeout=30)
print("Status:", r.status_code)
if r.ok:
    for m in r.json().get("data", []):
        print(m["id"])
else:
    print(r.text[:300])