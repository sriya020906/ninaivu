// React hook that owns the microphone and the speaker so only one of them is active at a time.
import { useCallback, useEffect, useRef, useState } from 'react';
import { canListen, startListening, speak, stopSpeaking, hasVoice } from './speech.js';
import { speechCode } from './i18n.js';

export function useVoice(lang, slow) {
  const [status, setStatus] = useState('idle'); // idle | listening | speaking
  const [interim, setInterim] = useState('');
  const [error, setError] = useState(null);
  const listenerRef = useRef(null);
  const langRef = useRef(lang);
  const slowRef = useRef(slow);
  langRef.current = lang;
  slowRef.current = slow;

  const stopListening = useCallback(() => {
    listenerRef.current?.stop();
    listenerRef.current = null;
  }, []);

  const say = useCallback(
    async (text, langOverride) => {
      if (!text) return;
      stopListening();
      setStatus('speaking');
      await speak(text, speechCode(langOverride || langRef.current), { slow: slowRef.current });
      setStatus((s) => (s === 'speaking' ? 'idle' : s));
    },
    [stopListening]
  );

  // Listens for ONE phrase. Resolves with { text, confidence } | { silence: true } | { error }.
  const listenOnce = useCallback(
    ({ silenceMs = 8000, langOverride } = {}) =>
      new Promise((resolve) => {
        stopSpeaking();
        stopListening();
        setError(null);
        setInterim('');
        if (!canListen) {
          setError('unsupported');
          return resolve({ error: 'unsupported' });
        }
        let settled = false;
        const done = (value) => {
          if (settled) return;
          settled = true;
          listenerRef.current?.stop();
          listenerRef.current = null;
          setStatus('idle');
          resolve(value);
        };
        setStatus('listening');
        listenerRef.current = startListening({
          lang: speechCode(langOverride || langRef.current),
          silenceMs,
          onInterim: setInterim,
          onResult: (r) => done(r),
          onSilence: () => done({ silence: true }),
          onError: (code) => {
            setError(code);
            done({ error: code });
          },
          onEnd: () => done({ text: '', confidence: 0 }),
        });
      }),
    [stopListening]
  );

  const stopAll = useCallback(() => {
    stopListening();
    stopSpeaking();
    setStatus('idle');
  }, [stopListening]);

  useEffect(() => stopAll, [stopAll]);

  return {
    status,
    interim,
    error,
    say,
    listenOnce,
    stopAll,
    canListen,
    voiceAvailable: hasVoice(speechCode(lang)),
  };
}
