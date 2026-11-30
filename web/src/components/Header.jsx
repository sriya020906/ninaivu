import { LANGS, t } from '../i18n.js';

export default function Header({ lang, onLang, slow, onSlow, onHome }) {
  return (
    <header className="header">
      <div className="brand-row">
        <button className="brand" onClick={onHome} aria-label={t('home', lang)}>
          <span className="brand-mark" aria-hidden>நி</span>
          <span>
            <span className="brand-name">Ninaivu</span>
            <span className="brand-tag">{t('appTagline', lang)}</span>
          </span>
        </button>
        <label className="slow-toggle">
          <input type="checkbox" checked={slow} onChange={(e) => onSlow(e.target.checked)} />
          <span>{t('slowSpeech', lang)}</span>
        </label>
      </div>
      <div className="lang-row" role="radiogroup" aria-label={t('chooseLanguage', lang)}>
        {Object.entries(LANGS).map(([code, l]) => (
          <button
            key={code}
            role="radio"
            aria-checked={lang === code}
            className={`lang-pill ${lang === code ? 'active' : ''}`}
            onClick={() => onLang(code)}
            lang={l.speech}
          >
            {l.native}
          </button>
        ))}
      </div>
    </header>
  );
}
