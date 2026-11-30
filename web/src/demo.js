// Demo mode driver: three scripted conversations that play through the REAL screens.
// Only the microphone is scripted (speech.js `demo`); taps are performed on the real buttons,
// and Ninaivu's extraction, grounding, read-back, recap and emergency logic run unchanged.
import { demo, demoFeed, demoReset } from './speech.js';
import { isServerAudioPlaying } from './ttsClient.js';
import { t } from './i18n.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Cancelled extends Error {}

function makeHelpers(isCancelled) {
  const check = () => {
    if (isCancelled()) throw new Cancelled();
  };
  const until = async (fn, timeout = 60000) => {
    const start = Date.now();
    while (!fn()) {
      check();
      if (Date.now() - start > timeout) throw new Error('Demo step timed out');
      await sleep(150);
    }
    check();
  };
  const speaking = () => Boolean(window.speechSynthesis?.speaking) || isServerAudioPlaying();
  // Waits until Ninaivu has finished talking (stable for a moment).
  const waitIdle = async () => {
    await sleep(500);
    await until(() => !speaking());
    await sleep(400);
    await until(() => !speaking());
  };
  const findButton = (label) =>
    [...document.querySelectorAll('button, a.btn')].find(
      (b) => b.offsetParent !== null && !b.disabled &&
        ((b.getAttribute('aria-label') || '').includes(label) || b.textContent.includes(label))
    );
  const tap = async (label) => {
    await until(() => findButton(label));
    const b = findButton(label);
    b.classList.add('demo-tap');
    await sleep(450);
    b.click();
  };
  const ninaivuText = () => document.querySelector('.bubble.ninaivu p')?.textContent || '';
  // Feeds one line once the app is actually listening for it.
  const say = async (text) => {
    await until(() => demo.waiter);
    demoFeed(text);
  };
  return { check, until, waitIdle, tap, say, ninaivuText };
}

// Answers every read-back question until `done()` is true. Questions about food get `food`, others "yes".
async function answerReview(h, { yes, food, done }) {
  for (;;) {
    await h.until(() => demo.waiter || done(), 90000);
    if (done()) return;
    const q = h.ninaivuText();
    const isFood = /before or after|முன்பா|पहले लेने/.test(q);
    demoFeed(isFood ? food : yes);
    await h.until(() => !demo.waiter);
    await h.until(() => !demo.busy);
  }
}

const SCENARIOS = {
  clean: {
    label: 'demoClean',
    async run({ app, h, caption }) {
      app.setLang('en', { announce: false });
      app.setTab('during');
      caption('demoCapConsent');
      await h.waitIdle();
      await h.tap(t('yesRecord', 'en'));
      caption('demoCapDoctor');
      for (const line of [
        'Your sugar is a little high.',
        'Take Metformin 500 mg after breakfast and dinner for 30 days.',
        'Atorvastatin 10 mg at night after food.',
        'Do an HbA1c test before the next visit.',
        'If you feel dizzy or sweaty, come immediately.',
        'Come back on 12 December.',
      ]) await h.say(line);
      await h.until(() => demo.waiter && !demo.busy);
      await h.tap(t('stopRecording', 'en'));
      caption('demoCapConfirm');
      await answerReview(h, { yes: 'Yes', food: 'After food', done: () => document.querySelector('.recap') });
      caption('demoCapRecap');
      await h.waitIdle();
      app.setTab('after');
      caption('demoCapAsk');
      await h.waitIdle();
      await h.tap(t('tapToSpeak', 'en'));
      await h.say('Is the night tablet before or after food?');
      await h.waitIdle();
    },
  },
  unclear: {
    label: 'demoUnclear',
    async run({ app, h, caption }) {
      app.setLang('ta', { announce: false });
      app.setTab('during');
      caption('demoCapConsent');
      await h.waitIdle();
      await h.tap(t('yesRecord', 'ta'));
      caption('demoCapDoctorTa');
      for (const line of [
        'மெட்ஃபார்மின் 500 எம்ஜி மார்னிங் அண்ட் நைட் ஆஃப்டர் ஃபுட்.',
        'அம்லோடிபின் 5 எம்ஜி நைட்ல சாப்பிடணும்.',
        'டிசம்பர் 12 கம் பேக்.',
      ]) await h.say(line);
      await h.until(() => demo.waiter && !demo.busy);
      await h.tap(t('stopRecording', 'ta'));
      caption('demoCapUnclear');
      await answerReview(h, { yes: 'ஆமாம்', food: 'சாப்பிட்டதுக்கு அப்புறம்', done: () => document.querySelector('.recap') });
      caption('demoCapRecap');
      await h.waitIdle();
    },
  },
  emergency: {
    label: 'demoEmergency',
    async run({ app, h, caption }) {
      app.setLang('en', { announce: false });
      app.setTab('home');
      caption('demoCapEmergency');
      await sleep(600);
      await h.tap(t('tapToSpeak', 'en'));
      await h.say('Please help, my father fell down and he has chest pain.');
      await h.until(() => document.querySelector('.emergency-screen'));
      caption('demoCapEmergencyShown');
      await h.waitIdle();
    },
  },
};

export const DEMO_IDS = Object.keys(SCENARIOS);
export const demoLabel = (id) => SCENARIOS[id].label;

// Runs one scenario. Resolves when it ends or is cancelled.
export async function runDemo(id, { app, caption, isCancelled }) {
  demoReset();
  demo.active = true;
  const h = makeHelpers(isCancelled);
  try {
    await SCENARIOS[id].run({ app, h, caption });
    caption('demoCapDone');
  } catch (err) {
    if (!(err instanceof Cancelled)) {
      console.error('[demo]', err);
      caption('demoCapError');
    }
  } finally {
    demo.active = false;
    demoReset();
  }
}
