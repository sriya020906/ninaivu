import { t } from '../i18n.js';
import { SpeakerIcon } from './Icons.jsx';

// On-screen mirror of everything spoken: what Ninaivu says and what the user said.
export function NinaivuSays({ text, lang, onReplay }) {
  if (!text) return null;
  return (
    <div className="bubble ninaivu" aria-live="polite">
      <div className="bubble-head">
        <span>{t('ninaivuSays', lang)}</span>
        {onReplay && (
          <button className="icon-btn" onClick={onReplay} aria-label={t('replay', lang)}>
            <SpeakerIcon />
          </button>
        )}
      </div>
      <p>{text}</p>
    </div>
  );
}

export function YouSaid({ text, interim, lang }) {
  if (!text && !interim) return null;
  return (
    <div className="bubble user" aria-live="polite">
      <div className="bubble-head"><span>{t('youSaid', lang)}</span></div>
      <p>
        {text}
        {interim && <span className="interim"> {interim}</span>}
      </p>
    </div>
  );
}
