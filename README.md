# Ninaivu (நினைவு, "memory")

**A voice-first memory helper for doctor visits, in English, Tamil and Hindi.**

Older adults, people with low literacy, and people living alone often leave the clinic unsure what the doctor said:
which tablet, how much, before or after food, when to come back. Ninaivu listens (with consent), pulls out the
medicines, tests, next visit and warning signs, **reads every dose back for a Yes/No check**, and then speaks a short
recap in the patient's language. Later the patient can just ask: *"Night tablet before or after food?"*

Built for the Scaler × Wispr Flow **Build for Bharat** hackathon, Round 2, theme *Healthcare access*.

> Ninaivu is not a doctor or an emergency service. It never diagnoses, suggests medicines or changes doses.
> Call **112** for emergencies.

## Run it

```bash
docker compose up --build
```

Open **http://localhost:3000** in **Google Chrome or Microsoft Edge** (desktop or Android).

No `.env` file and no API key are needed: without a key, Ninaivu uses its built-in offline rules.

### Browser requirements
- Speech recognition uses the browser's Web Speech API, available in **Chrome and Edge**. Firefox and Safari show a
  "cannot hear speech" message, and every action still has a tap button.
- The microphone only works on `http://localhost` or `https://`.
- Spoken replies use the voices installed on the device. If no Tamil or Hindi voice is installed, the text is still shown on screen.

## Environment variables

Copy `.env.example` to `.env` (optional):

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | *(empty)* | Google Gemini key for smarter extraction. Empty means offline rules ("key not set"). |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model name. |
| `PORT` | `3000` | Server port inside the container. |

The key stays on the server (`server/llm.js`) and is never sent to the browser.

## Demo mode
_Coming in milestone 5._

## Local development (without Docker)

```bash
cd server && npm install && npm start        # API + built app on :3000
cd web && npm install && npm run dev         # hot-reload UI on :5173 (proxies /api to :3000)
```

## Roadmap (not in this prototype)
- Speaker diarization (separating doctor and patient voices)
- Back-translation check of recaps
- Prescription photo OCR
- Login and multi-device sync
