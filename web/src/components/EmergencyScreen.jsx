import { useEffect, useRef } from 'react';
import { t } from '../i18n.js';
import { PhoneIcon } from './Icons.jsx';

const SIGN_KEYS = {
  chestPain: 'emergencySignChestPain',
  breathless: 'emergencySignBreathless',
  unconscious: 'emergencySignUnconscious',
  bleeding: 'emergencySignBleeding',
  strokeSigns: 'emergencySignStroke',
  accident: 'emergencySignAccident',
};

export default function EmergencyScreen({ sign, lang, onReturn }) {
  const callRef = useRef(null);
  const signText = t(SIGN_KEYS[sign] || 'emergencySignUnknown', lang);

  useEffect(() => callRef.current?.focus(), []);

  return (
    <div className="emergency-screen">
      <section
        className="emergency-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="emergency-title"
        aria-describedby="emergency-message"
      >
        <h1 id="emergency-title">{t('emergencyTitle', lang)}</h1>
        <p id="emergency-message" className="emergency-message">
          {t('emergencyDetected', lang, { sign: signText })}
        </p>
        <a ref={callRef} className="btn emergency-call" href="tel:112">
          <PhoneIcon width={30} height={30} />
          {t('emergencyCall112', lang)}
        </a>
        <p className="emergency-note">{t('emergencyCallNote', lang)}</p>
        <button className="btn emergency-return" onClick={onReturn}>
          {t('emergencyReturn', lang)}
        </button>
      </section>
    </div>
  );
}
