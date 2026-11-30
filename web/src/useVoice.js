// React hook that owns the microphone and the speaker so only one of them is active at a time.
import { useCallback, useEffect, useRef, useState } from 'react';
import { canListen as browserCanListen, demo, startListening, speak, stopSpeaking, voiceStatus, onVoicesChanged } from './speech.js';
import { speechCode } from './i18n.js';
import { serverTtsAvailable } from './ttsClient.js';

const canListenNow = () => browserCanListen || demo.active;

export function useVoice(lang, slow) {
  const [status, setStatus] = useState('idle'); // idle | listening | speaking | loading (fetching server audio)
  const [serverTts, setServerTts] = useState(null); // null = unknown yet
  const [ttsFailed, setTtsFailed] = useState(false);
  const [interim, setInterim] = useState('');
  const [, setVoicesTick] = useState(0);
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
    async (text, langOverride, { browserOnly = false } = {}) => {
      if (!text) return;
      abortListening();
      setStatus('speaking');
      const code = speechCode(langOverride || langRef.current);
      const result = await speak(text, code, {
        slow: slowRef.current,
        browserOnly,
        onLoading: (on) => setStatus((s) => (on ? 'loading' : s === 'loading' ? 'speaking' : s)),
      });
      if (!code.startsWith('en') && !browserOnly) {
        if (result === 'failed') setTtsFailed(true);
        if (result === 'spoken') setTtsFailed(false);
      }
      setStatus((s) => (s === 'speaking' || s === 'loading' ? 'idle' : s));
      return result;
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
        if (!canListenNow()) return resolve({ error: 'unsupported' });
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

  // Continuous recording of a visit. onPhrase({text, confidence}) for each finished phrase.
  // Returns { stop() }. onEnd fires once when the recording has fully stopped.
  const startRecording = useCallback(
    ({ langOverride, silenceMs = 10 * 60 * 1000, onPhrase, onSilence, onError, onEnd } = {}) => {
      stopSpeaking();
      abortListening();
      setInterim('');
      setStatus('listening');
      const handle = startListening({
        lang: speechCode(langOverride || langRef.current),
        continuous: true,
        silenceMs,
        onInterim: setInterim,
        onResult: (r) => {
          setInterim('');
          onPhrase?.(r);
        },
        onSilence: () => onSilence?.(),
        onError: (code) => onError?.(code),
        onEnd: () => {
          // Only reset state if this recording is still the active one (a newer one may have started).
          if (listenerRef.current === handle) {
            listenerRef.current = null;
            setInterim('');
            setStatus((s) => (s === 'listening' ? 'idle' : s));
          }
          onEnd?.();
        },
      });
      listenerRef.current = handle;
      return handle;
    },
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
  // Re-render when the browser finishes loading its voice list.
  useEffect(() => onVoicesChanged(() => setVoicesTick((n) => n + 1)), []);
  useEffect(() => {
    serverTtsAvailable().then(setServerTts);
  }, []);

  return {
    status,
    interim,
    say,
    listenOnce,
    startRecording,
    finishListening,
    stopAll,
    canListen: canListenNow(),
    // true | false (no voice installed for this language) | null (still loading)
    voiceAvailable: voiceStatus(speechCode(lang)),
    serverTts,
    // Show text instead of speech: no browser voice AND (no server TTS, or it just failed).
    textOnly: voiceStatus(speechCode(lang)) === false && (serverTts === false || ttsFailed),
  };
}
