// Thin wrappers over the browser Web Speech API (no keys, no audio ever stored).

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const canListen = Boolean(SR);
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

// ---------- Speech recognition ----------
// Starts listening. Callbacks:
//   onInterim(text)                 live words while the person is speaking
//   onResult({ text, confidence })  each finished phrase
//   onSilence()                     nothing heard for `silenceMs`
//   onError(code)                   'not-allowed' | 'audio-capture' | 'network' | ...
//   onEnd()                         recognizer fully stopped
// continuous=true keeps listening across phrases (used while recording a visit).
// ---------- Demo mode: a scripted "recognizer" ----------
// Demo mode replaces the microphone with scripted lines so the REAL app (extraction, grounding, read-back,
// recap, emergency) runs with no mic and no key. Each line is typed in live and spoken aloud.
export const demo = { active: false, queue: [], waiter: null, busy: false };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function demoNext() {
  if (demo.queue.length) return Promise.resolve(demo.queue.shift());
  return new Promise((resolve) => (demo.waiter = resolve));
}
export function demoFeed(text) {
  if (demo.waiter) {
    const w = demo.waiter;
    demo.waiter = null;
    w(text);
  } else demo.queue.push(text);
}
export function demoReset() {
  demo.queue = [];
  demo.busy = false;
  if (demo.waiter) {
    const w = demo.waiter;
    demo.waiter = null;
    w(null);
  }
}

function startDemoListening({ lang, continuous, onInterim, onResult, onEnd }) {
  let stopped = false;
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    onEnd?.();
  };
  (async () => {
    do {
      const text = await demoNext();
      if (stopped || text == null) break;
      demo.busy = true;
      // The other speaker (doctor while recording, patient when answering) gets a different pitch.
      const spoken = speak(text, lang, { pitch: continuous ? 0.8 : 1.25, other: true });
      const words = text.split(' ');
      for (let i = 1; i <= words.length && !stopped; i++) {
        onInterim?.(words.slice(0, i).join(' '));
        await sleep(140);
      }
      await spoken;
      demo.busy = false;
      if (stopped) break;
      onInterim?.('');
      onResult?.({ text, confidence: 0.93 });
    } while (continuous && !stopped);
    finish();
  })();
  return {
    stop() {
      stopped = true;
      if (demo.waiter) {
        const w = demo.waiter;
        demo.waiter = null;
        w(null);
      }
    },
  };
}

export function startListening({
  lang = 'en-IN',
  continuous = false,
  silenceMs = 8000,
  onInterim,
  onResult,
  onSilence,
  onError,
  onEnd,
} = {}) {
  if (demo.active) return startDemoListening({ lang, continuous, onInterim, onResult, onEnd });
  if (!SR) {
    onError?.('unsupported');
    onEnd?.();
    return { stop() {} };
  }
  let stopped = false;
  let silenceTimer = null;
  let rec = null;
  let gotFinal = false;

  const clearSilence = () => clearTimeout(silenceTimer);
  const armSilence = () => {
    clearSilence();
    silenceTimer = setTimeout(() => {
      if (stopped) return;
      stopped = true;
      try { rec.abort(); } catch {}
      onSilence?.();
    }, silenceMs);
  };

  const begin = () => {
    rec = new SR();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = continuous;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      armSilence();
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          gotFinal = true;
          onResult?.({ text: r[0].transcript.trim(), confidence: r[0].confidence });
        } else {
          interim += r[0].transcript;
        }
      }
      onInterim?.(interim.trim());
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // handled by silence timer / stop
      stopped = true;
      clearSilence();
      onError?.(e.error);
    };
    rec.onend = () => {
      // Chrome ends sessions on its own after a pause (or a 'no-speech' error after ~5s).
      // Restart until our own silence timer or the caller stops us.
      if (!stopped && (continuous || !gotFinal)) {
        try { begin(); } catch { finish(); }
        return;
      }
      finish();
    };
    rec.start();
  };

  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    clearSilence();
    onEnd?.();
  };

  try {
    begin();
    armSilence();
  } catch (err) {
    onError?.('start-failed');
    finish();
  }

  return {
    stop() {
      stopped = true;
      clearSilence();
      try { rec?.stop(); } catch {}
    },
  };
}

import { serverTtsAvailable, fetchAudio, playAudio, stopServerAudio } from './ttsClient.js';
import { redact } from './redact.js';

// ---------- Speech synthesis ----------
// Voices load asynchronously in Chrome (voiceschanged). We wait for them before choosing, and we never
// let an English voice read Tamil/Hindi text (it would only read the numbers).
let voices = [];
let voicesLoaded = false;
const voiceListeners = new Set();

function loadVoices() {
  voices = canSpeak ? window.speechSynthesis.getVoices() : [];
  if (voices.length) voicesLoaded = true;
  voiceListeners.forEach((fn) => fn());
}

const voicesReady = new Promise((resolve) => {
  if (!canSpeak) return resolve();
  loadVoices();
  if (voicesLoaded) return resolve();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    loadVoices();
    resolve();
  });
  // Some browsers never fire voiceschanged; after 2s we decide with what we have.
  setTimeout(() => {
    loadVoices();
    voicesLoaded = true;
    voiceListeners.forEach((fn) => fn());
    resolve();
  }, 2000);
});

if (canSpeak) window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

// Subscribe to voice list changes (returns an unsubscribe function).
export function onVoicesChanged(fn) {
  voiceListeners.add(fn);
  return () => voiceListeners.delete(fn);
}

const norm = (l) => (l || '').replace('_', '-').toLowerCase();

export function pickVoice(langCode) {
  const want = norm(langCode);
  const base = want.split('-')[0];
  const matches = voices.filter((v) => norm(v.lang) === want || norm(v.lang).split('-')[0] === base);
  // Prefer exact region, then natural/online voices (Edge has natural ta-IN and hi-IN voices).
  matches.sort(
    (a, b) =>
      (norm(b.lang) === want) - (norm(a.lang) === want) ||
      /natural|online|google/i.test(b.name) - /natural|online|google/i.test(a.name)
  );
  return matches[0] || null;
}

// true = a voice exists, false = voices are loaded and none matches, null = not known yet.
export function voiceStatus(langCode) {
  if (!canSpeak) return false;
  if (!voicesLoaded) return null;
  return Boolean(pickVoice(langCode));
}

let speakId = 0;

export function stopSpeaking() {
  speakId++;
  stopServerAudio();
  if (canSpeak) window.speechSynthesis.cancel();
}

// Speaks text in this order:
//   a) a matching browser voice (fast, free), sentence by sentence (Chrome cuts long utterances);
//   b) else our server TTS (Gemini) if available — one request, cached;
//   c) else nothing: the caller keeps the text on screen and shows the 'voice not installed' banner.
// Resolves to 'spoken' | 'novoice' | 'failed' | 'interrupted'.
// browserOnly: never send this text to the server (e.g. it contains the user's own words).
export async function speak(text, langCode = 'en-IN', { slow = false, browserOnly = false, onLoading, pitch = 1, other = false } = {}) {
  if (!text) return 'failed';
  if (other) { speakId++; stopServerAudio(); if (canSpeak) window.speechSynthesis.cancel(); } else stopSpeaking();
  const myId = speakId;
  await voicesReady;
  if (myId !== speakId) return 'interrupted';
  const voice = canSpeak ? pickVoice(langCode) : null;

  if (!voice && !langCode.startsWith('en')) {
    if (browserOnly || !(await serverTtsAvailable())) return 'novoice';
    if (myId !== speakId) return 'interrupted';
    onLoading?.(true);
    let url;
    try {
      url = await fetchAudio(redact(text), langCode.slice(0, 2));
    } catch {
      return 'failed';
    } finally {
      onLoading?.(false);
    }
    if (myId !== speakId) return 'interrupted';
    const ok = await playAudio(url, { slow });
    return myId !== speakId ? 'interrupted' : ok ? 'spoken' : 'failed';
  }
  if (!canSpeak) return 'novoice';
  const parts = text.split(/(?<=[.!?।])\s+/).filter(Boolean);
  for (const part of parts) {
    if (myId !== speakId) return 'interrupted';
    await new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice ? voice.lang.replace('_', '-') : langCode;
      if (voice) u.voice = voice;
      u.rate = slow ? 0.7 : 0.95;
      u.pitch = pitch;
      // Safety net: some browsers never fire onend.
      const guard = setTimeout(resolve, 2500 + part.length * (slow ? 160 : 110));
      u.onend = u.onerror = () => {
        clearTimeout(guard);
        resolve();
      };
      window.speechSynthesis.speak(u);
    });
  }
  return myId === speakId ? 'spoken' : 'interrupted';
}
