# Ninaivu — notes for Claude

Voice-first, mobile-first web app (React + Vite in `web/`, Express in `server/`) for the Scaler + Wispr Flow
"Build for Bharat" hackathon, Round 2, theme Healthcare access. Languages: English, Tamil, Hindi.

## Git rule (strict)
- NEVER run `git add`, `git commit` or `git push` yourself.
- At the end of each milestone: stop, say **COMMIT NOW**, and give the exact commands to paste
  (`git status`, `git add ...`, `git commit -m "..."`, `git push origin main`; use `git push -u origin main` the first time).
- Before the first commit, make sure `.gitignore` covers node_modules, dist and .env.
- Remote: https://github.com/sriya020906/ninaivu.git (branch main).

## Hard rules
- `docker compose up` must serve the real app on port 3000 with NO .env and NO API keys.
- Features that need a key show "key not set" and fall back (rule-based extraction + template recaps).
- Never write real keys into any file. Every env var is listed in `.env.example`.
- All UI strings and fixed safety lines live in `web/src/i18n.js` (en/ta/hi). Medicine names stay in English.
- The LLM provider is used ONLY in `server/llm.js` (Gemini via REST). Keys never reach the browser.

## Safety (non-negotiable)
- Never diagnose, suggest medicines or change doses.
- Every output must trace to the patient's words, the doctor's words or the saved recap.
- Ungrounded fields become "unclear". Every recap ends with the fixed safety line (not AI-generated).
- Emergency keywords are checked before anything else. Never replace 112.
- No raw audio is ever stored (the Web Speech API gives us text only).

## Commands
- Dev: `cd server && npm install && npm start` (port 3000) and `cd web && npm install && npm run dev` (5173, proxies /api).
- Build check: `cd web && npm run build`, then `cd server && npm start` serves `web/dist` on :3000.
- Docker: `docker compose up --build`.
