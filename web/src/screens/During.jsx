// The hero flow: consent -> capture (record doctor, or patient remembers) -> redact -> extract -> ground
// -> confirm every item -> spoken recap -> saved to history.
import { useEffect, useRef, useState } from 'react';
import { t, LANGS } from '../i18n.js';
import { NinaivuSays } from '../components/Bubbles.jsx';
import Review from '../components/Review.jsx';
import RecapCard from '../components/RecapCard.jsx';
import { RecordIcon, StopIcon, MicIcon } from '../components/Icons.jsx';
import { isLowConfidence, hasRealScore, needsConfirm } from '../useListen.js';
import { redact } from '../redact.js';
import { canonicalizeMedicines } from '../phonetic.js';
import { extractRules, fromLLM, ground, isEmptyRecap } from '../extract.js';
import { buildRecapText } from '../recap.js';
import { consents, recaps, newId } from '../store.js';

async function extract(redacted, lang) {
  try {
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: redacted, lang }),
    });
    const json = await res.json();
    if (json.source === 'llm' && json.data) return { data: fromLLM(json.data), engine: 'gemini' };
  } catch {
    /* server unreachable: fall through to offline rules */
  }
  return { data: extractRules(redacted), engine: 'rules' };
}

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function During({ app }) {
  const { lang, voice, setTab, onUtterance } = app;
  const [stage, setStage] = useState('consent'); // consent | capture | processing | noisy | empty | review | done
  const [mode, setMode] = useState(null); // record | memory
  const [encounter, setEncounter] = useState(null);
  const [phrases, setPhrases] = useState([]);
  const [typing, setTyping] = useState(!voice.canListen);
  const [typed, setTyped] = useState('');
  const [recLang, setRecLang] = useState(lang);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(null);
  const [micError, setMicError] = useState(null);
  const [paused, setPaused] = useState(false);
  const [emergencyPaused, setEmergencyPaused] = useState(false);

  const recRef = useRef(null);
  const stopRequested = useRef(false);
  const processing = useRef(false);
  const silences = useRef(0);
  const phrasesRef = useRef([]);
  const typedRef = useRef('');
  phrasesRef.current = phrases;
  typedRef.current = typed;

  // Ask for consent out loud when the screen opens.
  useEffect(() => {
    if (stage === 'consent') voice.say(`${t('consentQ', lang)} ${t('consentNote', lang)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, lang]);

  // Timer only runs while the microphone is actually live.
  const live = stage === 'capture' && voice.status === 'listening';
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [live]);

  useEffect(() => () => recRef.current?.stop(), []);

  const begin = (m = mode, l = recLang) => {
    if (!voice.canListen) return;
    stopRequested.current = false;
    setPaused(false);
    setEmergencyPaused(false);
    recRef.current = voice.startRecording({
      langOverride: l,
      // Doctors pause, so a recording keeps going through silence; only 2 minutes of silence pauses it.
      silenceMs: m === 'memory' ? 8000 : 2 * 60 * 1000,
      onPhrase: ({ text, confidence }) => {
        if (!text) return;
        const ok = !isLowConfidence(text, confidence, l);
        setPhrases((p) => [...p, { text, ok, confirm: ok && needsConfirm(confidence), confidence }]);
        if (onUtterance?.(text)) {
          setPaused(true);
          setEmergencyPaused(true);
          recRef.current?.stop();
        }
      },
      onSilence: async () => {
        if (m === 'record') {
          setPaused(true);
          voice.say(t('recPaused', lang));
          return;
        }
        silences.current += 1;
        if (silences.current === 1) {
          await voice.say(t('stillThere', lang));
          begin(m, l);
        } else {
          process();
        }
      },
      onError: (code) => {
        setMicError(code);
        setTyping(true);
      },
      onEnd: () => {
        if (stopRequested.current) process();
      },
    });
  };

  const startCapture = async (m) => {
    const id = newId('visit');
    const at = new Date().toISOString();
    consents.add({ encounterId: id, at, decision: m === 'record' ? 'recording-allowed' : 'doctor-declined-patient-recalls' });
    setEncounter({ id, consentAt: at });
    setMode(m);
    setPhrases([]);
    setTyped('');
    setElapsed(0);
    silences.current = 0;
    processing.current = false;
    setPaused(false);
    setEmergencyPaused(false);
    setStage('capture');
    await voice.say(t(m === 'record' ? 'recordingPrompt' : 'memoryPrompt', lang));
    begin(m, recLang);
  };

  const stopCapture = () => {
    stopRequested.current = true;
    if (recRef.current && voice.status === 'listening') {
      recRef.current.stop();
      setTimeout(process, 1500); // safety net if the browser never fires "end"
    } else {
      process();
    }
  };

  const switchRecLang = (l) => {
    setRecLang(l);
    if (stage === 'capture' && voice.status === 'listening') {
      recRef.current?.stop();
      setTimeout(() => begin(mode, l), 300);
    }
  };

  const onTypedChange = (event) => {
    const value = event.target.value;
    setTyped(value);
    if (onUtterance?.(value)) {
      setPaused(true);
      setEmergencyPaused(true);
      recRef.current?.stop();
    }
  };

  async function process() {
    if (processing.current) return;
    processing.current = true;
    recRef.current?.stop();
    const text = [...phrasesRef.current.filter((p) => p.ok).map((p) => p.text), typedRef.current]
      .map((s) => s.trim())
      .filter(Boolean)
      .join('. ');
    if (!text) {
      setStage('noisy');
      voice.say(t('noisy', lang));
      return;
    }
    setStage('processing');
    // Redact first, then turn Tamil/Devanagari spellings of English drug names into English,
    // so both Gemini and the offline rules see "metformin".
    const redacted = canonicalizeMedicines(redact(text));
    const { data, engine } = await extract(redacted, lang);
    const grounded = ground(data, redacted);
    if (isEmptyRecap(grounded)) {
      setStage('empty');
      voice.say(t('noMedsFound', lang));
      return;
    }
    setResult({ data: grounded, engine, transcript: redacted });
    setStage('review');
  }

  const onReviewDone = (final) => {
    const recap = {
      id: encounter.id,
      createdAt: new Date().toISOString(),
      consentAt: encounter.consentAt,
      mode,
      engine: result.engine,
      data: final,
      transcript: result.transcript, // redacted text only; audio is never stored
    };
    recaps.add(recap);
    setSaved(recap);
    setStage('done');
    voice.say(buildRecapText(final, lang));
  };

  const reset = () => {
    voice.stopAll();
    processing.current = false;
    setStage('consent');
  };

  // ---------- render ----------
  if (stage === 'consent') {
    return (
      <section className="screen">
        <NinaivuSays text={t('consentQ', lang)} lang={lang} onReplay={() => voice.say(t('consentQ', lang))} />
        <p className="note">{t('consentNote', lang)}</p>
        <button className="btn primary big" onClick={() => startCapture('record')}>
          <RecordIcon width={30} height={30} /> {t('yesRecord', lang)}
        </button>
        <button className="btn big" onClick={() => startCapture('memory')}>
          <MicIcon width={28} height={28} /> {t('doctorNo', lang)}
        </button>
      </section>
    );
  }

  if (stage === 'capture') {
    return (
      <section className="screen">
        <div className={`rec-bar ${live ? 'live' : ''} ${paused ? 'paused' : ''}`} role="status">
          <span className="rec-dot" aria-hidden />
          <strong>{t(mode === 'record' ? 'recording' : 'listeningMemory', lang)}</strong>
          <span className="rec-time">{mmss(elapsed)}</span>
        </div>
        {mode === 'record' && voice.canListen && (
          <div className="seg" role="radiogroup" aria-label={t('doctorSpeaks', lang)}>
            <span className="seg-label">{t('doctorSpeaks', lang)}</span>
            {Object.entries(LANGS).map(([code, l]) => (
              <button key={code} role="radio" aria-checked={recLang === code} className={`seg-btn ${recLang === code ? 'on' : ''}`} onClick={() => switchRecLang(code)}>
                {l.native}
              </button>
            ))}
          </div>
        )}
        {paused && (
          <div className="card issue warn" role="alert">
            <p className="issue-text">{t(emergencyPaused ? 'emergencyCapturePaused' : 'recPaused', lang)}</p>
            <div className="btn-row">
              {voice.canListen && (
                <button className="btn primary" onClick={() => begin(mode, recLang)}><RecordIcon /> {t('resume', lang)}</button>
              )}
              <button className="btn" onClick={stopCapture}>{t('makeRecap', lang)}</button>
            </div>
          </div>
        )}
        {micError && <div className="banner danger">{t(['not-allowed', 'service-not-allowed', 'audio-capture'].includes(micError) ? 'micBlocked' : 'noisy', lang)}</div>}
        {!voice.canListen && <div className="banner warn">{t('noRecognition', lang)}</div>}
        <div className="transcript" aria-live="polite">
          {phrases.map((p, i) => (
            <p key={i} className={!p.ok ? 'bad' : p.confirm ? 'confirm' : ''}>
              {p.text}
              {p.confirm && <em className="confirm-tag"> ({t('pleaseConfirm', lang)} · score {p.confidence.toFixed(2)})</em>}
              {!p.ok && (
                <em>
                  {' '}({t('unclearPhrase', lang)}
                  {hasRealScore(p.confidence) && <span className="score"> · score {p.confidence.toFixed(2)}</span>})
                </em>
              )}
            </p>
          ))}
          {voice.interim && <p className="interim">{voice.interim}</p>}
          {!phrases.length && !voice.interim && <p className="placeholder">{t(mode === 'record' ? 'recordingPrompt' : 'memoryPrompt', lang)}</p>}
        </div>
        {typing ? (
          <textarea className="text-input area" rows={4} value={typed} onChange={onTypedChange} placeholder={t('typePlaceholder', lang)} />
        ) : (
          <button className="link-btn" onClick={() => setTyping(true)}>{t('typeInstead', lang)}</button>
        )}
        <button className="btn danger big" onClick={stopCapture}>
          <StopIcon width={28} height={28} /> {voice.canListen ? t('stopRecording', lang) : t('useTyped', lang)}
        </button>
      </section>
    );
  }

  if (stage === 'processing') {
    return (
      <section className="screen">
        <div className="card center"><div className="spinner" aria-hidden /> {t('processing', lang)}</div>
      </section>
    );
  }

  if (stage === 'noisy' || stage === 'empty') {
    const key = stage === 'noisy' ? 'noisy' : 'noMedsFound';
    return (
      <section className="screen">
        <div className="card issue warn" role="alert"><p className="issue-text">{t(key, lang)}</p></div>
        <button className="btn primary big" onClick={reset}><MicIcon /> {t('tryAgain', lang)}</button>
        <button className="btn big" onClick={() => { processing.current = false; setTyping(true); setStage('capture'); }}>{t('typeInstead', lang)}</button>
      </section>
    );
  }

  if (stage === 'review' && result) {
    return (
      <section className="screen">
        <div className="engine-badge">{t(result.engine === 'gemini' ? 'engineLLM' : 'engineRules', lang)}</div>
        <Review initial={result.data} lang={lang} voice={voice} onDone={onReviewDone} onUtterance={onUtterance} />
      </section>
    );
  }

  if (stage === 'done' && saved) {
    return (
      <section className="screen">
        <NinaivuSays text={t('savedRecap', lang)} lang={lang} />
        <RecapCard recap={saved} lang={lang} onPlay={(text) => voice.say(text)} />
        <div className="meta center">
          {t('visitId', lang)}: {saved.id} · {t('consentLogged', lang, { x: new Date(saved.consentAt).toLocaleTimeString() })}
        </div>
        <button className="btn primary big" onClick={() => setTab('after')}>{t('tabAfter', lang)}</button>
        <button className="btn big" onClick={reset}>{t('startOver', lang)}</button>
      </section>
    );
  }

  return null;
}
