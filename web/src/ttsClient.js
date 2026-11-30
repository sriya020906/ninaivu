// Server-side TTS fallback (Gemini via our /api/tts proxy) for languages the browser cannot speak.
// Audio is cached in memory per (lang, text), so replaying a recap never calls the API twice.

let statusPromise = null;
export function serverTtsAvailable() {
  if (!statusPromise) {
    statusPromise = fetch('/api/tts/status')
      .then((r) => (r.ok ? r.json() : { available: false }))
      .then((j) => Boolean(j.available))
      .catch(() => false);
  }
  return statusPromise;
}

const cache = new Map(); // "lang|text" -> Promise<objectURL>
let current = null;
export const isServerAudioPlaying = () => Boolean(current);

export function stopServerAudio() {
  if (current) {
    current.pause();
    current = null;
  }
}

// Resolves to an object URL for the audio, or rejects on error / timeout (default 8s).
export function fetchAudio(text, lang, timeoutMs = 8000) {
  const key = `${lang}|${text}`;
  if (cache.has(key)) return cache.get(key);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const p = fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, lang }),
    signal: ctrl.signal,
  })
    .then((r) => {
      if (!r.ok) throw new Error(`tts ${r.status}`);
      return r.blob();
    })
    .then((blob) => URL.createObjectURL(blob))
    .finally(() => clearTimeout(timer));
  cache.set(key, p);
  p.catch(() => cache.delete(key)); // never cache failures
  return p;
}

// Plays the audio. Resolves true when it finished playing, false on error or interruption.
export function playAudio(url, { slow = false } = {}) {
  stopServerAudio();
  return new Promise((resolve) => {
    const a = new Audio(url);
    a.playbackRate = slow ? 0.8 : 1;
    current = a;
    const done = (ok) => {
      if (current === a) current = null;
      resolve(ok);
    };
    a.onended = () => done(true);
    a.onerror = () => done(false);
    a.onpause = () => {
      if (!a.ended) done(false);
    };
    a.play().catch(() => done(false));
  });
}
