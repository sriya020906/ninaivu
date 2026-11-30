import { useState } from 'react';
import MicButton from '../components/MicButton.jsx';
import VoiceIssue from '../components/VoiceIssue.jsx';
import { NinaivuSays, YouSaid } from '../components/Bubbles.jsx';
import { useListen } from '../useListen.js';
import { routeHome } from '../intents.js';
import { t } from '../i18n.js';
import { DEMO_IDS, demoLabel } from '../demo.js';

const TAB_KEYS = { before: 'tabBefore', during: 'tabDuring', after: 'tabAfter' };

export default function Home({ app }) {
  const { lang, setLang, voice, setTab } = app;
  const { listen, issue, answerDidYouSay } = useListen(voice, lang);
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState(null);
  const replyText = reply ?? t('howCanIHelp', lang);

  const respond = async (text, replyLang = lang) => {
    setReply(text);
    await voice.say(text, replyLang);
  };

  const onMic = async () => {
    setHeard('');
    const text = await listen({ onRecognized: app.onUtterance });
    if (!text) return;
    setHeard(text);
    const route = routeHome(text);
    if (route.type === 'language') {
      setLang(route.lang, { announce: false });
      return respond(`${t('languageSet', route.lang)} ${t('howCanIHelp', route.lang)}`, route.lang);
    }
    if (route.type === 'tab') {
      await respond(t('opening', lang, { x: t(TAB_KEYS[route.tab], lang) }));
      return setTab(route.tab);
    }
    respond(t('homeHint', lang));
  };

  return (
    <section className="screen home">
      {!voice.canListen && <div className="banner warn">{t('noRecognition', lang)}</div>}
      <NinaivuSays text={replyText} lang={lang} onReplay={() => voice.say(replyText)} />
      <YouSaid text={heard} interim={voice.status === 'listening' ? voice.interim : ''} lang={lang} />
      <VoiceIssue issue={issue} lang={lang} onRetry={onMic} onAnswer={answerDidYouSay} />
      <MicButton
        status={voice.status}
        onStart={onMic}
        onStop={voice.finishListening}
        lang={lang}
        disabled={!voice.canListen}
      />
      <p className="hint">{t('homeHint', lang)}</p>
      <div className="card demo-card">
        <strong>{t('demoTitle', lang)}</strong>
        <p className="note">{t('demoHint', lang)}</p>
        {DEMO_IDS.map((id) => (
          <button key={id} className="btn block" onClick={() => app.startDemo(id)}>{t(demoLabel(id), lang)}</button>
        ))}
      </div>
    </section>
  );
}
