// Reads back every medicine, time and date for Yes/No confirmation and asks about each unclear item.
// Every step can be answered by voice or by tapping.
import { useEffect, useRef, useState } from 'react';
import { t, yesNo, TIME_LABELS } from '../i18n.js';
import { UNCLEAR, parseFood, parseTimes, parseDose, parseVisit, isUnsure } from '../extract.js';
import { medicineSentence, visitLine, testScheduleLine } from '../recap.js';
import { useListen } from '../useListen.js';
import { NinaivuSays, YouSaid } from './Bubbles.jsx';
import VoiceIssue from './VoiceIssue.jsx';
import MicButton from './MicButton.jsx';
import { MedRow } from './RecapCard.jsx';
import { CheckIcon, XIcon } from './Icons.jsx';

let stepSeq = 0;
const mk = (type, med) => ({ id: ++stepSeq, type, med });

function medSteps(m, i) {
  const s = [];
  if (m.dose === UNCLEAR) s.push(mk('dose', i));
  if (m.times === UNCLEAR) s.push(mk('times', i));
  if (m.food === UNCLEAR) s.push(mk('food', i));
  s.push(mk('confirmMed', i));
  return s;
}

export function buildSteps(d) {
  const steps = [];
  d.medicines.forEach((m, i) => {
    if (m.name !== UNCLEAR) steps.push(...medSteps(m, i));
  });
  steps.push(mk(d.nextVisit === UNCLEAR ? 'visit' : 'confirmVisit'));
  if (d.tests.length || d.testSchedules?.length) steps.push(mk('confirmTests'));
  return steps;
}

function questionFor(step, d, lang) {
  const m = step.med != null ? d.medicines[step.med] : null;
  switch (step.type) {
    case 'confirmMed':
      return `${medicineSentence(m, lang)} ${t('isRight', lang)}`;
    case 'confirmVisit':
      return `${visitLine(d.nextVisit, lang)} ${t('isRight', lang)}`;
    case 'confirmTests':
      return `${[
        d.tests.length ? t('testsAre', lang, { x: d.tests.join(', ') }) : '',
        ...(d.testSchedules || []).map((schedule) => testScheduleLine(schedule, lang)),
      ].filter(Boolean).join(' ')} ${t('isRight', lang)}`;
    case 'food':
      return t('qFood', lang, { name: m.name });
    case 'times':
      return t('qTimes', lang, { name: m.name });
    case 'dose':
      return t('qDose', lang, { name: m.name });
    case 'visit':
      return t('qVisit', lang);
    default:
      return '';
  }
}

// Returns the parsed answer, null for "not sure", or undefined when the words were not understood.
function parseAnswer(step, text) {
  if (step.type.startsWith('confirm')) return yesNo(text) || undefined;
  if (isUnsure(text)) return null;
  if (step.type === 'food') return parseFood(text, { short: true }) || undefined;
  if (step.type === 'times') {
    const x = parseTimes(text);
    return x.length ? x : undefined;
  }
  if (step.type === 'dose') return parseDose(text) || undefined;
  if (step.type === 'visit') return parseVisit(text) || undefined;
  return undefined;
}

const clone = (x) => JSON.parse(JSON.stringify(x));

export default function Review({ initial, lang, voice, onDone, onUtterance }) {
  const [data, setData] = useState(() => clone(initial));
  const [queue, setQueue] = useState(() => buildSteps(initial));
  const [idx, setIdx] = useState(0);
  const [heard, setHeard] = useState('');
  const [timesPick, setTimesPick] = useState([]);
  const [typed, setTyped] = useState('');
  const { listen, issue, answerDidYouSay, clearIssue } = useListen(voice, lang);
  const token = useRef(0);
  const finished = useRef(false);
  const state = useRef({ data, queue, idx });
  state.current = { data, queue, idx };

  const step = queue[idx];
  const question = step ? questionFor(step, data, lang) : '';

  const answer = (forStep, value) => {
    const { data: d0, queue: q0, idx: i0 } = state.current;
    if (!q0[i0] || q0[i0].id !== forStep.id) return;
    token.current++;
    voice.stopAll();
    clearIssue();
    const d = clone(d0);
    const insert = [];
    const m = forStep.med != null ? d.medicines[forStep.med] : null;
    const mark = (field) => (m.byPatient = [...new Set([...(m.byPatient || []), field])]);

    switch (forStep.type) {
      case 'confirmMed':
        if (value === 'yes') m.confirmed = true;
        else if (!m.retried) {
          m.retried = true;
          m.dose = m.times = m.food = UNCLEAR;
          insert.push(...medSteps(m, forStep.med));
        } else m.unconfirmed = true;
        break;
      case 'food':
        m.food = value || UNCLEAR;
        if (value) mark('food');
        break;
      case 'times':
        m.times = value && value.length ? value : UNCLEAR;
        if (value?.length) mark('times');
        break;
      case 'dose':
        m.dose = value || UNCLEAR;
        if (value) mark('dose');
        break;
      case 'visit':
        d.nextVisit = value || UNCLEAR;
        d.visitByPatient = Boolean(value);
        break;
      case 'confirmVisit':
        if (value === 'no') {
          d.nextVisit = UNCLEAR;
          if (!d.visitRetried) {
            d.visitRetried = true;
            insert.push(mk('visit'));
          }
        }
        break;
      case 'confirmTests':
        if (value === 'no') {
          d.tests = [];
          d.testSchedules = [];
        }
        break;
      default:
    }
    const q = [...q0.slice(0, i0 + 1), ...insert, ...q0.slice(i0 + 1)];
    setHeard('');
    setTyped('');
    setData(d);
    setQueue(q);
    setIdx(i0 + 1);
  };

  const run = async (s, { speakQuestion = true } = {}) => {
    const my = ++token.current;
    if (speakQuestion) await voice.say(questionFor(s, state.current.data, lang));
    for (let attempt = 0; attempt < 2; attempt++) {
      if (token.current !== my) return;
      const text = await listen();
      if (token.current !== my || !text) return; // noisy / silence: buttons + Retry stay on screen
      setHeard(text);
      if (onUtterance?.(text)) return; // e.g. emergency took over
      const value = parseAnswer(s, text);
      if (value !== undefined) return answer(s, value);
      if (attempt === 0) await voice.say(t(s.type.startsWith('confirm') ? 'sayYesNo' : 'sayAgain', lang));
    }
  };

  useEffect(() => {
    if (!step) {
      if (!finished.current) {
        finished.current = true;
        onDone(state.current.data);
      }
      return;
    }
    const m = step.med != null ? state.current.data.medicines[step.med] : null;
    setTimesPick(m && m.times !== UNCLEAR ? m.times : []);
    run(step);
    return () => {
      token.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.id]);

  if (!step) return null;
  const m = step.med != null ? data.medicines[step.med] : null;
  const isConfirm = step.type.startsWith('confirm');

  return (
    <div className="review">
      <div className="review-head">
        <strong>{t('checkTitle', lang)}</strong>
        <span className="step-count">{t('stepOf', lang, { i: idx + 1, n: queue.length })}</span>
      </div>
      <div className="progress"><div style={{ width: `${((idx + 1) / queue.length) * 100}%` }} /></div>

      <NinaivuSays text={question} lang={lang} onReplay={() => run(step)} />
      {m && <MedRow m={m} lang={lang} />}

      {isConfirm && (
        <div className="btn-row">
          <button className="btn primary" onClick={() => answer(step, 'yes')}><CheckIcon /> {t('yes', lang)}</button>
          <button className="btn" onClick={() => answer(step, 'no')}><XIcon /> {t('no', lang)}</button>
        </div>
      )}

      {step.type === 'food' && (
        <div className="choice-col">
          <button className="btn primary" onClick={() => answer(step, 'before')}>{t('beforeFood', lang)}</button>
          <button className="btn primary" onClick={() => answer(step, 'after')}>{t('afterFood', lang)}</button>
          <button className="btn" onClick={() => answer(step, null)}>{t('notSure', lang)}</button>
        </div>
      )}

      {step.type === 'times' && (
        <div className="choice-col">
          <div className="toggle-row">
            {Object.keys(TIME_LABELS).map((k) => (
              <button
                key={k}
                className={`btn toggle ${timesPick.includes(k) ? 'on' : ''}`}
                aria-pressed={timesPick.includes(k)}
                onClick={() => setTimesPick((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
              >
                {TIME_LABELS[k][lang]}
              </button>
            ))}
          </div>
          <div className="btn-row">
            <button className="btn primary" disabled={!timesPick.length} onClick={() => answer(step, timesPick)}>{t('done', lang)}</button>
            <button className="btn" onClick={() => answer(step, null)}>{t('notSure', lang)}</button>
          </div>
        </div>
      )}

      {(step.type === 'dose' || step.type === 'visit') && (
        <form
          className="choice-col"
          onSubmit={(e) => {
            e.preventDefault();
            const v = step.type === 'dose' ? parseDose(typed) : parseVisit(typed);
            if (v) answer(step, v);
          }}
        >
          <input
            className="text-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={step.type === 'dose' ? '500 mg' : '12 December / 2 weeks'}
            aria-label={question}
          />
          <div className="btn-row">
            <button className="btn primary" type="submit" disabled={!(step.type === 'dose' ? parseDose(typed) : parseVisit(typed))}>{t('done', lang)}</button>
            <button className="btn" type="button" onClick={() => answer(step, null)}>{t('notSure', lang)}</button>
          </div>
        </form>
      )}

      <YouSaid text={heard} interim={voice.status === 'listening' ? voice.interim : ''} lang={lang} />
      <VoiceIssue issue={issue} lang={lang} onRetry={() => run(step, { speakQuestion: false })} onAnswer={answerDidYouSay} />
      <MicButton
        size="small"
        status={voice.status}
        onStart={() => run(step, { speakQuestion: false })}
        onStop={voice.finishListening}
        lang={lang}
        disabled={!voice.canListen}
      />
    </div>
  );
}
