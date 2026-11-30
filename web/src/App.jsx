import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Tabs from './components/Tabs.jsx';
import Footer from './components/Footer.jsx';
import Home from './screens/Home.jsx';
import Before from './screens/Before.jsx';
import During from './screens/During.jsx';
import After from './screens/After.jsx';
import EmergencyScreen from './components/EmergencyScreen.jsx';
import { useVoice } from './useVoice.js';
import { settings } from './store.js';
import { t } from './i18n.js';
import { monitorEmergencyInput } from './emergency.js';
import { runDemo, demoLabel } from './demo.js';
import { useRef } from 'react';

export default function App() {
  const saved = settings.get();
  const [lang, setLangState] = useState(saved.lang || 'en');
  const [slow, setSlowState] = useState(Boolean(saved.slow));
  const [tab, setTab] = useState('home');
  const [emergency, setEmergency] = useState(null);
  const [demoRun, setDemoRun] = useState(null); // { id, caption, running }
  const demoToken = useRef(0);
  const voice = useVoice(lang, slow);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (code, { announce = true } = {}) => {
      setLangState(code);
      settings.set({ lang: code });
      if (announce) voice.say(`${t('languageSet', code)} ${t('howCanIHelp', code)}`, code);
    },
    [voice]
  );

  const setSlow = (v) => {
    setSlowState(v);
    settings.set({ slow: v });
  };

  const goHome = () => {
    voice.stopAll();
    setTab('home');
  };

  const onUtterance = useCallback((text) => {
    return monitorEmergencyInput(text, (sign) => {
      voice.stopAll();
      setEmergency(sign);
      // Say it out loud too: the person may not be looking at the screen.
      setTimeout(() => voice.say(`${t('emergencyTitle', langRef.current)}. ${t('emergencyCallNote', langRef.current)}`), 300);
    });
  }, [voice]);

  const langRef = useRef(lang);
  langRef.current = lang;

  const startDemo = async (id) => {
    const my = ++demoToken.current;
    voice.stopAll();
    setEmergency(null);
    setDemoRun({ id, caption: 'demoCapStart', running: true });
    await runDemo(id, {
      app: { setLang, setTab },
      caption: (key) => my === demoToken.current && setDemoRun((d) => d && { ...d, caption: key }),
      isCancelled: () => my !== demoToken.current,
    });
    if (my === demoToken.current) setDemoRun((d) => d && { ...d, running: false });
  };
  const stopDemo = () => {
    demoToken.current++;
    voice.stopAll();
    setDemoRun(null);
  };

  const app = { lang, setLang, slow, voice, tab, setTab, onUtterance, startDemo };

  return (
    <div className={`app ${voice.textOnly ? 'no-voice' : ''}`}>
      <div hidden={Boolean(emergency)}>
        <Header lang={lang} onLang={setLang} slow={slow} onSlow={setSlow} onHome={goHome} />
        {voice.textOnly && (
          <div className="banner warn voice-banner" role="status">
            {t('noVoice', lang)}
            <small>{t('noVoiceTip', lang)}</small>
          </div>
        )}
        {voice.status === 'loading' && (
          <div className="voice-loading" role="status">
            <span className="spinner small" aria-hidden /> {t('preparingVoice', lang)}
          </div>
        )}
        <main className="main">
          {tab === 'home' && <Home app={app} />}
          {tab === 'before' && <Before app={app} />}
          {tab === 'during' && <During app={app} />}
          {tab === 'after' && <After app={app} />}
        </main>
        <Tabs tab={tab} onTab={(id) => { voice.stopAll(); setTab(id); }} lang={lang} />
        <Footer lang={lang} />
      </div>
      {demoRun && (
        <div className="demo-bar" role="status" aria-live="polite">
          <span className="demo-pill">{t('demoTitle', lang)} · {t(demoLabel(demoRun.id), lang)}</span>
          <span className="demo-caption">{t(demoRun.caption, lang)}</span>
          <button className="btn demo-stop" onClick={stopDemo}>{demoRun.running ? t('demoStop', lang) : t('demoClose', lang)}</button>
        </div>
      )}
      {emergency && <EmergencyScreen sign={emergency} lang={lang} onReturn={() => setEmergency(null)} />}
    </div>
  );
}
