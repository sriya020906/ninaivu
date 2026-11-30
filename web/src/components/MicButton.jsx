import { t } from '../i18n.js';
import { MicIcon, StopIcon } from './Icons.jsx';

// The one huge mic button. Tap to listen, tap again to stop.
export default function MicButton({ status, onStart, onStop, lang, disabled, size = 'huge' }) {
  const listening = status === 'listening';
  const label = listening ? t('stop', lang) : status === 'speaking' ? t('speaking', lang) : t('tapToSpeak', lang);
  return (
    <div className={`mic-wrap ${size}`}>
      <button
        className={`mic ${listening ? 'listening' : ''} ${status === 'speaking' ? 'speaking' : ''}`}
        onClick={listening ? onStop : onStart}
        disabled={disabled}
        aria-label={label}
      >
        {listening ? <StopIcon width={56} height={56} /> : <MicIcon width={64} height={64} />}
      </button>
      <div className="mic-label" aria-live="polite">
        {listening ? t('listening', lang) : label}
      </div>
    </div>
  );
}
