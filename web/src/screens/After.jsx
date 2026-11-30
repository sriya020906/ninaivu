// History of saved recaps. (M4 adds "Ask" — answers only from the saved recap.)
import { useState } from 'react';
import { t } from '../i18n.js';
import { NinaivuSays } from '../components/Bubbles.jsx';
import RecapCard from '../components/RecapCard.jsx';
import { recaps } from '../store.js';

export default function After({ app }) {
  const { lang, voice, setTab } = app;
  const [list] = useState(() => recaps.all());
  const [open, setOpen] = useState(list[0]?.id || null);

  if (!list.length) {
    return (
      <section className="screen">
        <NinaivuSays text={t('noRecaps', lang)} lang={lang} onReplay={() => voice.say(t('noRecaps', lang))} />
        <button className="btn primary big" onClick={() => setTab('during')}>{t('tabDuring', lang)}</button>
      </section>
    );
  }

  return (
    <section className="screen">
      <NinaivuSays text={t('afterIntro', lang)} lang={lang} onReplay={() => voice.say(t('afterIntro', lang))} />
      {list.map((r) => (
        <div key={r.id} onClick={() => setOpen(r.id)}>
          <RecapCard recap={r} lang={lang} compact={open !== r.id} onPlay={(text) => voice.say(text)} />
        </div>
      ))}
    </section>
  );
}
