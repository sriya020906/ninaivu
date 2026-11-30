// React hook that owns the microphone and the speaker so only one of them is active at a time.
import { useCallback, useEffect, useRef, useState } from 'react';
import { canListen, startListening, speak, stopSpeaking, hasVoice } from './speech.js';
import { speechCode } from './i18n.js';

export function useVoice(lang, slow) {
  const [status, setStatus] = useState('idle'); // idle | listening | speaking
  const [interim, setInterim] = useState('');
  const listenerRef = useRef(null);
  const manualStopRef = useRef(false);
  const settleRef = useRef(null);
  const langRef = useRef(lang);
  const slowRef = useRef(slow);
  langRef.current = lang;
  slowRef.current = slow;

  const abortListening = useCallback(() => {
    listenerRef.current?.stop();
    listenerRef.current = null;
    settleRef.current?.({ cancelled: true });
  }, []);

  const say = useCallback(
    async (text, langOverride) => {
      if (!text) return;
      abortListening();
      setStatus('speaking');
      await speak(text, speechCode(langOverride || langRef.current), { slow: slowRef.current });
      setStatus((s) => (s === 'speaking' ? 'idle' : s));
    },
    [abortListening]
  );

  // Listens for ONE phrase. Resolves with exactly one of:
  //   { text, confidence } | { silence: true } | { error } | { cancelled: true }
  const listenOnce = useCallback(
    ({ silenceMs = 8000, langOverride } = {}) =>
      new Promise((resolve) => {
        stopSpeaking();
        abortListening();
        setInterim('');
        if (!canListen) return resolve({ error: 'unsupported' });
        manualStopRef.current = false;
        let settled = false;
        const done = (value) => {
          if (settled) return;
          settled = true;
          if (settleRef.current === done) settleRef.current = null;
          listenerRef.current?.stop();
          listenerRef.current = null;
          setStatus('idle');
          resolve(value);
        };
        settleRef.current = done;
        setStatus('listening');
        listenerRef.current = startListening({
          lang: speechCode(langOverride || langRef.current),
          silenceMs,
          onInterim: setInterim,
          onResult: (r) => done(r),
          onSilence: () => done({ silence: true }),
          onError: (code) => done({ error: code }),
          onEnd: () => done(manualStopRef.current ? { cancelled: true } : { text: '', confidence: 0 }),
        });
      }),
    [abortListening]
  );

  // User tapped "Stop" while talking: keep whatever Chrome already heard.
  const finishListening = useCallback(() => {
    manualStopRef.current = true;
    listenerRef.current?.stop();
  }, []);

  const stopAll = useCallback(() => {
    abortListening();
    stopSpeaking();
    setStatus('idle');
  }, [abortListening]);

  useEffect(() => stopAll, [stopAll]);

  return {
    status,
    interim,
    say,
    listenOnce,
    finishListening,
    stopAll,
    canListen,
    voiceAvailable: hasVoice(speechCode(lang)),
  };
}
