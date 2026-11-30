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

// ---------- Speech synthesis ----------
let voices = [];
function loadVoices() {
  voices = canSpeak ? window.speechSynthesis.getVoices() : [];
}
if (canSpeak) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function pickVoice(langCode) {
  const base = langCode.split('-')[0];
  return (
    voices.find((v) => v.lang === langCode) ||
    voices.find((v) => v.lang.replace('_', '-').startsWith(base + '-')) ||
    voices.find((v) => v.lang.startsWith(base)) ||
    null
  );
}

export function hasVoice(langCode) {
  if (!canSpeak) return false;
  if (!voices.length) loadVoices();
  return voices.length === 0 ? true : Boolean(pickVoice(langCode)); // unknown yet: assume yes
}

let speakId = 0;

export function stopSpeaking() {
  speakId++;
  if (canSpeak) window.speechSynthesis.cancel();
}

// Speaks text sentence by sentence (Chrome cuts long utterances). Resolves when done
// or when interrupted by stopSpeaking() / a newer speak() call.
export function speak(text, langCode = 'en-IN', { slow = false } = {}) {
  if (!canSpeak || !text) return Promise.resolve();
  stopSpeaking();
  const myId = speakId;
  const parts = text.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const voice = pickVoice(langCode);
  return parts.reduce(
    (chain, part) =>
      chain.then(
        () =>
          new Promise((resolve) => {
            if (myId !== speakId) return resolve();
            const u = new SpeechSynthesisUtterance(part);
            u.lang = langCode;
            if (voice) u.voice = voice;
            u.rate = slow ? 0.7 : 0.95;
            // Safety net: some browsers never fire onend.
            const guard = setTimeout(resolve, 2500 + part.length * (slow ? 160 : 110));
            u.onend = u.onerror = () => {
              clearTimeout(guard);
              resolve();
            };
            window.speechSynthesis.speak(u);
          })
      ),
    Promise.resolve()
  );
}
