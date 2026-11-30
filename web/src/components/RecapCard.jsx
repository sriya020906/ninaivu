// Visual recap: one card per medicine plus next visit, tests and warning signs.
// Unclear values are shown in orange as "Ask your doctor"; values the patient supplied are tagged "you said".
import { t } from '../i18n.js';
import { UNCLEAR } from '../extract.js';
import { timesText, durationText, visitText, warningText, buildRecapText, testScheduleLine } from '../recap.js';
import { SpeakerIcon } from './Icons.jsx';

function Field({ label, value, lang, byPatient }) {
  const unclear = value == null;
  return (
    <div className={`field ${unclear ? 'unclear' : ''}`}>
      <span className="field-label">{label}</span>
      <span className="field-value">
        {unclear ? t('askDoctor', lang) : value}
        {byPatient && <em className="tag">{t('youSaidTag', lang)}</em>}
      </span>
    </div>
  );
}

export function MedRow({ m, lang }) {
  const by = (f) => (m.byPatient || []).includes(f);
  const food = m.food === UNCLEAR ? null : t(m.food === 'before' ? 'beforeFood' : 'afterFood', lang);
  return (
    <div className={`med ${m.confirmed ? 'confirmed' : ''} ${m.unconfirmed ? 'unconfirmed' : ''}`}>
      <div className="med-name">{m.name === UNCLEAR ? '—' : m.name}</div>
      {m.unconfirmed && <div className="med-warn">{t('unconfirmed', lang)}</div>}
      <div className="fields">
        <Field label={t('lblDose', lang)} value={m.dose === UNCLEAR ? null : m.dose} lang={lang} byPatient={by('dose')} />
        <Field label={t('lblWhen', lang)} value={timesText(m.times, lang)} lang={lang} byPatient={by('times')} />
        <Field label={t('lblFood', lang)} value={food} lang={lang} byPatient={by('food')} />
        {m.days !== UNCLEAR && <Field label={t('lblDays', lang)} value={durationText(m.days, lang)} lang={lang} />}
      </div>
    </div>
  );
}

export default function RecapCard({ recap, lang, onPlay, compact }) {
  const d = recap.data;
  const when = new Date(recap.createdAt);
  return (
    <article className="card recap">
      <div className="recap-head">
        <div>
          <h2>{t('recapTitle', lang)}</h2>
          <div className="meta">
            {when.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
            {t(recap.engine === 'gemini' ? 'engineLLM' : 'engineRules', lang)}
          </div>
        </div>
        {onPlay && (
          <button className="btn primary" onClick={() => onPlay(buildRecapText(d, lang))}>
            <SpeakerIcon /> {t('playRecap', lang)}
          </button>
        )}
      </div>
      {!compact && (
        <>
          {d.medicines.map((m, i) => <MedRow key={i} m={m} lang={lang} />)}
          <div className="fields">
            <Field label={t('lblNextVisit', lang)} value={visitText(d.nextVisit, lang)} lang={lang} byPatient={d.visitByPatient} />
            {d.tests.length > 0 && <Field label={t('lblTests', lang)} value={d.tests.join(', ')} lang={lang} />}
            {d.testSchedules?.length > 0 && (
              <Field
                label={t('lblTestSchedule', lang)}
                value={d.testSchedules.map((schedule) => testScheduleLine(schedule, lang)).join(' ')}
                lang={lang}
              />
            )}
          </div>
          {d.warningSigns.length > 0 && (
            <div className="warnings">
              <strong>{t('lblWarnings', lang)}:</strong> {d.warningSigns.map((w) => warningText(w, lang)).join(', ')}
            </div>
          )}
          <p className="recap-text">{buildRecapText(d, lang)}</p>
        </>
      )}
    </article>
  );
}
