import { t } from '../i18n.js';
import { CheckIcon, XIcon, MicIcon } from './Icons.jsx';

// Shows the tap alternatives for every voice problem: noisy/empty, silence, mic error, "Did you say X?".
export default function VoiceIssue({ issue, lang, onRetry, onAnswer }) {
  if (!issue) return null;

  if (issue.type === 'didYouSay') {
    return (
      <div className="card issue" role="alertdialog" aria-live="assertive">
        <p className="issue-text">{t('didYouSay', lang, { x: issue.text })}</p>
        <div className="btn-row">
          <button className="btn primary" onClick={() => onAnswer(true)}>
            <CheckIcon /> {t('yes', lang)}
          </button>
          <button className="btn" onClick={() => onAnswer(false)}>
            <XIcon /> {t('no', lang)}
          </button>
        </div>
      </div>
    );
  }

  const key =
    issue.type === 'stopped'
      ? 'stoppedListening'
      : issue.type === 'error'
        ? ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(issue.code)
          ? 'micBlocked'
          : issue.code === 'unsupported'
            ? 'noRecognition'
            : 'noisy'
        : 'noisy';

  return (
    <div className={`card issue ${issue.type === 'noisy' ? 'warn' : ''}`} role="alert">
      <p className="issue-text">{t(key, lang)}</p>
      {issue.code !== 'unsupported' && (
        <button className="btn primary block" onClick={onRetry}>
          <MicIcon /> {t('tryAgain', lang)}
        </button>
      )}
    </div>
  );
}
