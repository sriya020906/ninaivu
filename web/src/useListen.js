// Robust "listen for one answer" flow shared by every screen:
// - 8s silence -> asks "Are you still there?" once, then stops.
// - empty or low-confidence (<0.7) -> "It is noisy..." + Retry; the text is NEVER used.
// - two failed tries in a row -> "Did you say X?" with Yes/No (voice or tap).
import { useCallback, useRef, useState } from 'react';
import { t, yesNo } from './i18n.js';

export const MIN_CONFIDENCE = 0.7;

// Chrome reports confidence 0 (or nothing) for many ta-IN / hi-IN results: that means "no score", not "bad".
// A result is low-confidence only when the browser gives a real score strictly between 0 and 0.7.
export function hasRealScore(confidence) {
  return typeof confidence === 'number' && Number.isFinite(confidence) && confidence > 0;
}
// Chrome scores correct Tamil/Hindi lower than English, so those use a lower cut-off.
export function minConfidence(lang = 'en') {
  return /^(ta|hi)/.test(lang) ? 0.4 : MIN_CONFIDENCE;
}
export function isLowConfidence(text, confidence, lang = 'en') {
  if (!text || !text.trim()) return true;
  return hasRealScore(confidence) && confidence < minConfidence(lang);
}
// Accepted but below 0.7 (only possible for ta/hi): kept and used, shown as "please confirm".
// The voice read-back of every medicine, dose and date catches recognition mistakes.
export function needsConfirm(confidence) {
  return hasRealScore(confidence) && confidence < MIN_CONFIDENCE;
}

export function useListen(voice, lang) {
  const [issue, setIssue] = useState(null); // null | {type:'noisy'|'stopped'|'error', code?} | {type:'didYouSay', text}
  const fails = useRef(0);
  const pending = useRef(null); // { resolve, text } while "Did you say X?" is open
  const langRef = useRef(lang);
  langRef.current = lang;

  const answerDidYouSay = useCallback(
    (accepted) => {
      const p = pending.current;
      if (!p) return;
      pending.current = null;
      voice.stopAll();
      if (accepted) {
        fails.current = 0;
        setIssue(null);
        p.resolve(p.text);
      } else {
        fails.current = 0;
        setIssue({ type: 'noisy' });
        voice.say(t('sayAgain', langRef.current));
        p.resolve(null);
      }
    },
    [voice]
  );

  // Resolves with the accepted text, or null when there is nothing usable.
  const listen = useCallback(
    async ({ silenceMs = 8000, onRecognized } = {}) => {
      const L = langRef.current;
      if (pending.current) answerDidYouSay(false);
      setIssue(null);

      let r = await voice.listenOnce({ silenceMs });
      if (r.silence) {
        await voice.say(t('stillThere', L));
        r = await voice.listenOnce({ silenceMs });
        if (r.silence) {
          setIssue({ type: 'stopped' });
          voice.say(t('stoppedListening', L));
          return null;
        }
      }
      if (r.cancelled) return null;
      if (r.error) {
        const blocked = ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(r.error);
        setIssue({ type: 'error', code: r.error });
        voice.say(t(blocked ? 'micBlocked' : r.error === 'unsupported' ? 'noRecognition' : 'noisy', L));
        return null;
      }

      const text = (r.text || '').trim();
      if (text && onRecognized?.(text)) return null;
      if (!isLowConfidence(text, r.confidence, L)) {
        fails.current = 0;
        return text;
      }

      fails.current += 1;
      if (fails.current >= 2 && text) {
        setIssue({ type: 'didYouSay', text });
        return new Promise((resolve) => {
          pending.current = { resolve, text };
          (async () => {
            // Contains the user's own words: browser voice only, never sent to the server.
            await voice.say(t('didYouSay', L, { x: text }), undefined, { browserOnly: true });
            if (pending.current?.text !== text) return; // already answered by tap
            const a = await voice.listenOnce({ silenceMs: 7000 });
            if (pending.current?.text !== text) return;
            const yn = yesNo(a.text);
            if (yn) answerDidYouSay(yn === 'yes');
            // otherwise the Yes/No buttons stay on screen
          })();
        });
      }
      setIssue({ type: 'noisy' });
      voice.say(t('noisy', L));
      return null;
    },
    [voice, answerDidYouSay]
  );

  const clearIssue = useCallback(() => setIssue(null), []);

  return { listen, issue, answerDidYouSay, clearIssue };
}
