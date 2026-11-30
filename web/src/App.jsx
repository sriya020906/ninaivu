import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Tabs from './components/Tabs.jsx';
import Footer from './components/Footer.jsx';
import Home from './screens/Home.jsx';
import Placeholder from './screens/Placeholder.jsx';
import { useVoice } from './useVoice.js';
import { settings } from './store.js';
import { t } from './i18n.js';

export default function App() {
  const saved = settings.get();
  const [lang, setLangState] = useState(saved.lang || 'en');
  const [slow, setSlowState] = useState(Boolean(saved.slow));
  const [tab, setTab] = useState('home');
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

  const app = { lang, setLang, slow, voice, tab, setTab };

  return (
    <div className="app">
      <Header lang={lang} onLang={setLang} slow={slow} onSlow={setSlow} onHome={goHome} />
      <main className="main">
        {tab === 'home' && <Home app={app} />}
        {tab === 'before' && <Placeholder app={app} introKey="beforeIntro" />}
        {tab === 'during' && <Placeholder app={app} introKey="duringIntro" />}
        {tab === 'after' && <Placeholder app={app} introKey="afterIntro" />}
      </main>
      <Tabs tab={tab} onTab={(id) => { voice.stopAll(); setTab(id); }} lang={lang} />
      <Footer lang={lang} />
    </div>
  );
}
