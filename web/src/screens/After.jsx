// History of saved recaps. (M4 adds "Ask" — answers only from the saved recap.)
import { useState } from 'react';
import { t } from '../i18n.js';
import { NinaivuSays, YouSaid } from '../components/Bubbles.jsx';
import RecapCard from '../components/RecapCard.jsx';
import MicButton from '../components/MicButton.jsx';
import VoiceIssue from '../components/VoiceIssue.jsx';
import { useListen } from '../useListen.js';
import { recaps } from '../store.js';
import { answerAsk, ASK_FALLBACK } from '../ask.js';

export default function After({ app }) {
  const { lang, voice, setTab } = app;
  const [list] = useState(() => recaps.all());
  const [open, setOpen] = useState(list[0]?.id || null);
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const listener = useListen(voice, lang);
  const selected = list.find((r) => r.id === open) || list[0] || null;

  const submitQuestion = async (rawQuestion) => {
    if (loading) return;
    const text = String(rawQuestion || '').trim();
    if (!text) {
      setError(t('askEmpty', lang));
      return;
    }
    setError('');
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 120));
      const answer = answerAsk(selected, text, lang);
      setAnswers((items) => [...items, { recapId: selected?.id, question: text, answer }]);
      setQuestion('');
    } catch {
      setAnswers((items) => [
        ...items,
        { recapId: selected?.id, question: text, answer: ASK_FALLBACK },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoice = async () => {
    const text = await listener.listen({ onRecognized: app.onUtterance });
    if (!text) return;
    setQuestion(text);
    await submitQuestion(text);
  };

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
      {selected && (
        <section className="ask-card card" aria-labelledby="ask-title">
          <h2 id="ask-title">{t('askTitle', lang)}</h2>
          <div className="ask-messages" aria-live="polite">
            {answers
              .filter((item) => item.recapId === selected.id)
              .map((item, index) => (
                <div className="ask-turn" key={`${selected.id}-${index}`}>
                  <YouSaid text={item.question} lang={lang} />
                  <NinaivuSays
                    text={item.answer}
                    lang={lang}
                    onReplay={() => voice.say(item.answer)}
                  />
                </div>
              ))}
          </div>
          {loading && (
            <div className="ask-loading" role="status">
              <span className="spinner small" aria-hidden />
              {t('askLoading', lang)}
            </div>
          )}
          {error && <div className="ask-error" role="alert">{error}</div>}
          <form
            className="ask-form"
            onSubmit={(event) => {
              event.preventDefault();
              submitQuestion(question);
            }}
          >
            <label className="ask-label" htmlFor="ask-question">{t('askPlaceholder', lang)}</label>
            <input
              id="ask-question"
              className="text-input"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={t('askPlaceholder', lang)}
              disabled={loading}
            />
            <button className="btn primary ask-send" type="submit" disabled={loading || !question.trim()}>
              {t('askSend', lang)}
            </button>
          </form>
          <MicButton
            status={voice.status}
            onStart={handleVoice}
            onStop={() => voice.finishListening()}
            lang={lang}
            disabled={loading || !voice.canListen}
            size="small"
          />
          <VoiceIssue
            issue={listener.issue}
            lang={lang}
            onRetry={handleVoice}
            onAnswer={listener.answerDidYouSay}
          />
        </section>
      )}
    </section>
  );
}
