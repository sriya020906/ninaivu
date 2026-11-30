import { useState } from 'react';
import { NinaivuSays, YouSaid } from '../components/Bubbles.jsx';
import MicButton from '../components/MicButton.jsx';
import VoiceIssue from '../components/VoiceIssue.jsx';
import { useListen } from '../useListen.js';
import { t } from '../i18n.js';

export default function Before({ app }) {
  const { lang, voice, onUtterance } = app;
  const [symptoms, setSymptoms] = useState('');
  const [heard, setHeard] = useState('');
  const { listen, issue, answerDidYouSay } = useListen(voice, lang);

  const onTextChange = (event) => {
    const value = event.target.value;
    setSymptoms(value);
    onUtterance?.(value);
  };

  const onMic = async () => {
    const text = await listen({ onRecognized: (recognized) => onUtterance?.(recognized) });
    if (!text) return;
    setHeard(text);
    setSymptoms((previous) => [previous.trim(), text].filter(Boolean).join(' '));
  };

  return (
    <section className="screen">
      <NinaivuSays
        text={t('beforeIntro', lang)}
        lang={lang}
        onReplay={() => voice.say(t('beforeIntro', lang))}
      />
      <label className="before-label" htmlFor="before-symptoms">{t('beforeSymptomsLabel', lang)}</label>
      <textarea
        id="before-symptoms"
        className="text-input area"
        rows={5}
        value={symptoms}
        onChange={onTextChange}
        placeholder={t('beforeSymptomsPlaceholder', lang)}
      />
      <p className="note">{t('beforeSymptomsNote', lang)}</p>
      {!voice.canListen && <div className="banner warn">{t('noRecognition', lang)}</div>}
      <YouSaid text={heard} interim={voice.status === 'listening' ? voice.interim : ''} lang={lang} />
      <VoiceIssue issue={issue} lang={lang} onRetry={onMic} onAnswer={answerDidYouSay} />
      <MicButton
        status={voice.status}
        onStart={onMic}
        onStop={voice.finishListening}
        lang={lang}
        disabled={!voice.canListen}
        size="small"
      />
    </section>
  );
}
