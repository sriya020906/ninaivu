// Ninaivu server: serves the built frontend and proxies LLM calls so API keys stay server-side.
import './env.js';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { llmStatus, extractWithLLM, ttsStatus, synthesize } from './llm.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const DIST = path.resolve(__dirname, '../web/dist');

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, llm: llmStatus() });
});

// Body: { transcript: string (already redacted by the client), lang: 'en'|'ta'|'hi' }
// Returns { source: 'llm', data } or { source: 'none', reason } so the client falls back to rules.
app.post('/api/extract', async (req, res) => {
  const transcript = String(req.body?.transcript || '').slice(0, 8000);
  if (!transcript.trim()) return res.status(400).json({ error: 'empty transcript' });
  if (llmStatus() !== 'ready') return res.json({ source: 'none', reason: 'key not set' });
  try {
    const data = await extractWithLLM(scrub(transcript));
    res.json({ source: 'llm', data });
  } catch (err) {
    console.error('[extract] LLM failed:', err.message);
    res.json({ source: 'none', reason: 'llm error' });
  }
});

// ---- Text-to-speech fallback for languages the browser cannot speak ----
app.get('/api/tts/status', (_req, res) => {
  res.json({ available: ttsStatus(), reason: ttsStatus() ? undefined : 'key not set' });
});

// Body: { text, lang }. Only short reply/recap text (already redacted on the client) is accepted.
app.post('/api/tts', async (req, res) => {
  const text = String(req.body?.text || '').trim();
  const lang = String(req.body?.lang || '');
  if (!ttsStatus()) return res.status(503).json({ error: 'key not set' });
  if (!text || text.length > 1500 || !['en', 'ta', 'hi'].includes(lang)) {
    return res.status(400).json({ error: 'bad request' });
  }
  try {
    const { audio, type } = await synthesize(scrub(text), lang);
    res.set({ 'Content-Type': type, 'Cache-Control': 'private, max-age=86400' }).send(audio);
  } catch (err) {
    console.error('[tts] failed:', err.message);
    res.status(502).json({ error: 'tts failed' });
  }
});

// Defence in depth: the client already redacts, but never forward phone/ID-like numbers.
function scrub(text) {
  return text
    .replace(/(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g, '[phone]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[id]');
}

if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get('*', (_req, res) => res.sendFile(path.join(DIST, 'index.html')));
} else {
  app.get('/', (_req, res) =>
    res.status(500).send('Frontend not built. Run "npm run build" in web/ or use docker compose up.')
  );
}

app.listen(PORT, () => {
  console.log(`Ninaivu running on http://localhost:${PORT} (LLM: ${llmStatus()})`);
});
