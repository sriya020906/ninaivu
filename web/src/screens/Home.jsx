import { useState } from 'react';
import MicButton from '../components/MicButton.jsx';
import { NinaivuSays, YouSaid } from '../components/Bubbles.jsx';
import { t, detectLanguageName } from '../i18n.js';

export default function Home({ app }) {
  const { lang, setLang, voice } = app;
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState(null);
  const replyText = reply ?? t('howCanIHelp', lang);

  const respond = (text, replyLang = lang) => {
    setReply(text);
    voice.say(text, replyLang);
  };

  const onMic = async () => {
    setHeard('');
    const r = await voice.listenOnce();
    if (r.error === 'not-allowed' || r.error === 'service-not-allowed') return setReply(t('micBlocked', lang));
    if (r.error) return setReply(t('noRecognition', lang));
    if (!r.text) return;
    setHeard(r.text);
    const picked = detectLanguageName(r.text);
    if (picked) {
      setLang(picked, { announce: false });
      return respond(`${t('languageSet', picked)} ${t('howCanIHelp', picked)}`, picked);
    }
    respond(t('homeHint', lang));
  };

  return (
    <section className="screen home">
      {!voice.canListen && <div className="banner warn">{t('noRecognition', lang)}</div>}
      <NinaivuSays text={replyText} lang={lang} onReplay={() => voice.say(replyText)} />
      <YouSaid text={heard} interim={voice.status === 'listening' ? voice.interim : ''} lang={lang} />
      <MicButton status={voice.status} onStart={onMic} onStop={voice.stopAll} lang={lang} disabled={!voice.canListen} />
      <p className="hint">{t('chooseLanguage', lang)}</p>
    </section>
  );
}
