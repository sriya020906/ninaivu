import { NinaivuSays } from '../components/Bubbles.jsx';
import { t } from '../i18n.js';

export default function Placeholder({ app, introKey }) {
  const { lang, voice } = app;
  return (
    <section className="screen">
      <NinaivuSays text={t(introKey, lang)} lang={lang} onReplay={() => voice.say(t(introKey, lang))} />
      <div className="card muted">{t('comingSoon', lang)}</div>
    </section>
  );
}
