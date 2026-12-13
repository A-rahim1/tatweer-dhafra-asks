# AI tools used

| Tool | What it was used for | Where |
|---|---|---|
| Claude (Anthropic) | Planning, design and code review, drafting code, documentation and outreach messages. The builder ran and tested everything. | Throughout the build |
| ChatGPT (OpenAI) | Organising feedback into a list of possible improvements. Its suggestions were reviewed; several were changed or dropped. | Planning only |
| Gemini models via Google AI Studio (free tier) | In the pipeline: rewrite each wish in English, tag it, group similar wishes into themes, write launch kits in English and Arabic. Several models are tried in order if one is busy. | `pipeline/classify.py`, `build_board.py`, `build_kits.py`, `gemini_client.py` |
| Groq (Llama models), optional | Backup if Gemini is unavailable. Only used when a Groq key is configured. (Delete this row if it is not used.) | `pipeline/gemini_client.py` |

## How AI is kept in check

- Personal details are removed locally before any text is sent to an AI model.
- Wishes are treated as untrusted text. The prompts tell the model to ignore instructions inside wishes, and the output is forced into fixed lists of categories, tags and flags. A test wish trying to give instructions was flagged as spam.
- The ranking is rule-based Python, not an AI judgement.
- Launch kits may only use facts supplied by the code. Their prices are limited to bands seen in the data, and fixed notices about licences and Arabic review are written by hand.
- The Arabic text of launch kits is AI-written and has not yet been reviewed by a native speaker.
- The public board reads static data files, so it never depends on a live AI call.
