// The ONLY file that knows which LLM provider we use (Google Gemini, REST, no SDK).
// To swap providers, rewrite llmStatus() and extractWithLLM() here; nothing else changes.

const KEY = (process.env.GEMINI_API_KEY || '').trim();
const MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
const PLACEHOLDER = /^(your-|changeme|xxx)/i;

export function llmStatus() {
  return KEY && !PLACEHOLDER.test(KEY) ? 'ready' : 'key not set';
}

const SYSTEM = `You extract facts from a doctor-patient conversation transcript (English, Tamil, Hindi or code-mixed).
Return ONLY JSON matching this shape:
{"medicines":[{"name":"","dose":"","times":[],"food":"","days":""}],"tests":[],"nextVisit":"","warningSigns":[]}
Rules:
- Copy only what is said. Never add, infer, recommend or change anything. Never diagnose.
- Medicine names always in English spelling as spoken (e.g. "Metformin"). dose like "500 mg".
- times: any of "morning","afternoon","night" (map breakfast->morning, lunch->afternoon, dinner->night).
- food: "before" or "after" food.
- days: number of days as digits, e.g. "30".
- nextVisit: the date/day as said, e.g. "12 December".
- tests and warningSigns: short English phrases.
- If anything is missing or not clearly said, use the string "unclear" (or [] for empty lists).`;

export async function extractWithLLM(transcript) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: 'user', parts: [{ text: `Transcript:\n${transcript}` }] }],
      generationConfig: { temperature: 0, responseMimeType: 'application/json' },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no text');
  return JSON.parse(text);
}

// ---------------- Text-to-speech (Gemini TTS) ----------------
// Used only when the browser has no voice for Tamil/Hindi. Gemini returns raw PCM (16-bit, mono,
// usually 24 kHz); we wrap it in a WAV header. Model name is configurable because it changes often;
// on 404 we try the next known name and remember the one that works.
const TTS_MODELS = [
  (process.env.GEMINI_TTS_MODEL || '').trim(),
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
].filter((m, i, a) => m && a.indexOf(m) === i);
const TTS_VOICE = (process.env.GEMINI_TTS_VOICE || 'Kore').trim();
let workingTtsModel = null;

const ttsCache = new Map(); // key "lang|text" -> Buffer (wav). Small LRU.
const TTS_CACHE_MAX = 150;

export function ttsStatus() {
  return llmStatus() === 'ready';
}

function pcmToWav(pcm, sampleRate = 24000, channels = 1, bits = 16) {
  const header = Buffer.alloc(44);
  const byteRate = (sampleRate * channels * bits) / 8;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE((channels * bits) / 8, 32);
  header.writeUInt16LE(bits, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function callTts(model, text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: TTS_VOICE } } },
      },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (res.status === 404) return { notFound: true };
  if (!res.ok) throw new Error(`Gemini TTS HTTP ${res.status}`);
  const json = await res.json();
  const part = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part) throw new Error('Gemini TTS returned no audio');
  const mime = part.inlineData.mimeType || '';
  const bytes = Buffer.from(part.inlineData.data, 'base64');
  if (/wav|mpeg|mp3/i.test(mime)) return { audio: bytes, type: /wav/i.test(mime) ? 'audio/wav' : 'audio/mpeg' };
  const rate = Number((mime.match(/rate=(\d+)/) || [])[1]) || 24000;
  return { audio: pcmToWav(bytes, rate), type: 'audio/wav' };
}

// Returns { audio: Buffer, type } . Throws on failure.
export async function synthesize(text, lang) {
  const key = `${lang}|${text}`;
  if (ttsCache.has(key)) {
    const hit = ttsCache.get(key);
    ttsCache.delete(key);
    ttsCache.set(key, hit); // refresh LRU position
    return hit;
  }
  const models = workingTtsModel ? [workingTtsModel] : TTS_MODELS;
  for (const model of models) {
    const out = await callTts(model, text);
    if (out.notFound) continue;
    workingTtsModel = model;
    ttsCache.set(key, out);
    if (ttsCache.size > TTS_CACHE_MAX) ttsCache.delete(ttsCache.keys().next().value);
    return out;
  }
  throw new Error(`No Gemini TTS model found (tried ${models.join(', ')})`);
}
