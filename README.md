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
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model used for extraction. |
| `GEMINI_TTS_MODEL` | *(empty: tries known names)* | Gemini text-to-speech model, used only when the browser has no Tamil/Hindi voice. |
| `GEMINI_TTS_VOICE` | `Kore` | Gemini prebuilt voice name. |
| `PORT` | `3000` | Server port inside the container. |

The key stays on the server (`server/llm.js`) and is never sent to the browser.

## Demo mode (no microphone, no key)

On the Home screen, scroll to **Demo mode** and pick a scenario. It plays through the **real** app: only the microphone
is replaced by scripted lines (typed in live and spoken aloud). Taps are made on the real buttons, and a caption bar
explains each step. **Stop demo** ends it at any time.

1. **Clean recap (English):** consent, then the doctor speaks. Ninaivu reads back every medicine, dose and date, the patient
   confirms, and a spoken recap is saved. Then the patient asks *"Is the night tablet before or after food?"*, answered only from the recap.
2. **Unclear item (Tamil, code-mixed):** the doctor says *"அம்லோடிபின் 5 எம்ஜி நைட்ல சாப்பிடணும்"* without saying
   before or after food, so Ninaivu asks instead of guessing.
3. **Emergency:** *"my father fell down and he has chest pain"* opens the emergency screen with one-tap **Call 112**.

## How it works

1. **Consent first.** Recording starts only after an explicit tap. The consent time and visit ID are logged.
2. **Speech to text** with the browser Web Speech API (en-IN, ta-IN, hi-IN). Audio is never stored.
3. **Redaction:** names, phone numbers and ID numbers are removed before anything leaves the device.
4. **Code-mixed medical terms:** a ta-IN or hi-IN recognizer writes English drug names in Tamil or Devanagari script.
   Ninaivu matches them by sound (`web/src/phonetic.js`) and turns them back into English, e.g. மெட்ஃபார்மின் → Metformin.
5. **Extraction** with Gemini (if a key is set), or offline rules.
6. **Grounding check:** any medicine name, dose or date not supported by the transcript becomes *unclear*.
7. **Voice confirmation:** every item is read back for Yes/No, and unclear items are asked about.
8. **Recap** from templates in the chosen language (never AI-written), always ending with the fixed line:
   *"If you feel worse or notice a warning sign, go to the clinic or call 112."*
9. **Emergency words** (chest pain, accident, bleeding, can't breathe, and Tamil/Hindi equivalents) are checked
   before anything else, on every utterance.

### Speech notes
- Chrome often reports confidence **0** for Tamil and Hindi, which means "no score". English phrases below 0.7 are dropped.
  For Tamil and Hindi the cut-off is 0.4, and phrases scoring 0.4–0.7 are kept but marked "please confirm".
- Chrome on Windows has no Tamil voice. Ninaivu then uses Gemini text-to-speech through the server (if a key is set),
  or shows the text in large type with a banner. **Microsoft Edge** includes natural Tamil and Hindi voices.

## Tests

```bash
cd web && npm install && npm test
```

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
- Daily check-in with warning-sign follow-up, dose reminders, sharing recaps with family
- Trusted-contact calling with a spoken emergency summary
