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
