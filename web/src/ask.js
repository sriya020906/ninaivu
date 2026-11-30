import { normalize, parseDate, UNCLEAR } from './extract.js';
import { MEDICINES, TIMES, displayMedName } from './lexicon.js';
import { AND, EN_TIME_PHRASE, MONTH_LABELS, t } from './i18n.js';
import { timesText, durationText, visitText } from './recap.js';

export const ASK_FALLBACK = 'I am not sure. Please ask your doctor.';

function includesAny(text, aliases) {
  const q = normalize(text);
  return aliases.some((alias) => q.includes(normalize(alias).trim()));
}

function medMatchesQuestion(m, question) {
  const q = normalize(question);
  if (m.name === UNCLEAR) return false;
  const key = Object.keys(MEDICINES).find((k) => displayMedName(k) === m.name);
  const aliases = key ? MEDICINES[key] : [m.name];
  return aliases.some((alias) => q.includes(normalize(alias).trim()));
}

function candidatesForQuestion(d, question) {
  const nameMatches = d.medicines.filter((m) => medMatchesQuestion(m, question));
  if (nameMatches.length) return nameMatches;

  const timeMatches = d.medicines.filter((m) => {
    if (m.times === UNCLEAR) return false;
    return m.times.some((time) => includesAny(question, TIMES[time] || [time]));
  });
  if (timeMatches.length) return timeMatches;

  return d.medicines.length === 1 ? d.medicines : [];
}

function scheduleTimeText(times, lang) {
  if (lang === 'en') {
    const phrases = times.map((time) => EN_TIME_PHRASE[time] || time);
    return phrases.length <= 1 ? (phrases[0] || '') : phrases.slice(0, -1).join(', ') + AND.en + phrases[phrases.length - 1];
  }
  return timesText(times, lang);
}

function asksAboutPreparation(question) {
  return includesAny(question, [
    'prepare', 'preparation', 'before going', 'before the scan', 'before scan',
    'before my scan', 'before the test', 'before test', 'fasting', 'what should i do',
    'செய்ய வேண்டுமா', 'முன்னேற்பாடு', 'ஸ்கேன் செய்வதற்கு முன்', 'ஸ்கேன் முன்',
    'जाने से पहले', 'तैयारी', 'तैयार', 'स्कैन से पहले', 'जांच से पहले',
  ]);
}

function asksAboutMedicine(question) {
  return includesAny(question, [
    'medicine', 'medicines', 'medication', 'tablet', 'tablets', 'pill', 'pills', 'drug', 'drugs',
    'மருந்து', 'மாத்திரை', 'दवा', 'दवाई', 'गोली', 'गोलियां', 'गोलियाँ',
  ]);
}

function mentionsScan(text) {
  return includesAny(text, ['scan', 'ultrasound', 'sonogram', 'ஸ்கேன்', 'அல்ட்ராசவுண்ட்', 'स्कैन', 'अल्ट्रासाउंड']) ||
    /\b(mri|ct|pet)\b/u.test(normalize(text));
}

function asksAboutScanSchedule(question) {
  const asksWhen = includesAny(question, [
    'when', 'what date', 'date', 'scheduled', 'schedule', 'appointment', 'எப்போது', 'தேதி', 'कब', 'तारीख',
  ]);
  return mentionsScan(question) && asksWhen;
}

function scanDateFromSavedTranscript(recap) {
  const schedules = (recap?.data?.testSchedules || []).filter((entry) =>
    mentionsScan(entry.test)
  );
  if (schedules.length === 1) return schedules[0];
  if (schedules.length > 1) return null;

  const transcript = String(recap?.transcript || '');
  const clauses = transcript.split(/[.!?।\n]+/);
  for (const clause of clauses) {
    if (!mentionsScan(clause)) continue;
    const date = parseDate(clause);
    if (date) return { test: 'Scan', date };
  }
  return null;
}

export function answerAsk(recap, question, lang = 'en') {
  const q = String(question || '').trim();
  if (!q) return ASK_FALLBACK;
  if (!recap?.data) return t('askFallback', lang);

  const d = recap.data;
  const qNorm = normalize(q);

  if (asksAboutPreparation(qNorm)) return t('askFallback', lang);

  const medicationQuestion = asksAboutMedicine(qNorm);
  if (medicationQuestion && !d.medicines.length) return t('askFallback', lang);

  if (asksAboutScanSchedule(qNorm)) {
    const schedule = scanDateFromSavedTranscript(recap);
    if (!schedule) return t('askFallback', lang);
    const dateText = `${schedule.date.day} ${MONTH_LABELS[lang]?.[schedule.date.month] ?? MONTH_LABELS.en[schedule.date.month]}`;
    return t('askScanDate', lang, { test: schedule.test, date: dateText });
  }

  const asksVisit = includesAny(qNorm, [
    'next visit', 'come back', 'follow up', 'follow-up', 'review',
    'when should i visit', 'visit the doctor again', 'see the doctor again', 'doctor again', 'next appointment',
    'அடுத்த வருகை', 'மீண்டும் வர', 'எப்போது வர', 'அடுத்த முறை',
    'மருத்துவரை மீண்டும்', 'டாக்டரை மீண்டும்',
    'अगली मुलाक़ात', 'दोबारा आना', 'कब आना', 'फिर से आ',
    'डॉक्टर से फिर', 'डॉक्टर को फिर',
  ]);
  if (asksVisit) {
    if (d.nextVisit === UNCLEAR) return t('askFallback', lang);
    return d.nextVisit.type === 'date'
      ? t('askNextVisitDate', lang, { date: visitText(d.nextVisit, lang) })
      : t('askNextVisitAfter', lang, { duration: visitText(d.nextVisit, lang) });
  }

  const asksTests = includesAny(qNorm, [
    'test', 'tests', 'lab', 'investigation', 'பரிசோதனை', 'டெஸ்ட்', 'जांच', 'जाँच', 'परीक्षा',
    'which scan', 'what scan', 'which scans', 'what scans',
    'எந்த ஸ்கேன்', 'என்ன ஸ்கேன்', 'कौन सा स्कैन', 'कौन-सा स्कैन', 'कौन सी जांच', 'कौन सी जाँच',
  ]);
  if (asksTests) {
    if (!d.tests.length) return t('askFallback', lang);
    return t('rTests', lang, { x: d.tests.join(', ') });
  }

  const asksWarnings = includesAny(qNorm, [
    'warning', 'warning sign', 'worse', 'symptom', 'danger',
    'எச்சரிக்கை', 'அறிகுறி', 'चेतावनी', 'लक्षण',
  ]);
  if (asksWarnings) {
    if (!d.warningSigns.length) return t('askFallback', lang);
    return t('rWarnings', lang, { x: d.warningSigns.join(', ') });
  }

  const candidates = candidatesForQuestion(d, q);
  if (candidates.length !== 1) return t('askFallback', lang);
  const m = candidates[0];

  if (m.unconfirmed || m.name === UNCLEAR) return t('askFallback', lang);

  const asksDose = includesAny(qNorm, [
    'dose', 'how much', 'milligram', 'mg', 'mcg',
    'அளவு', 'எவ்வளவு', 'खुराक', 'कितनी',
  ]);
  if (asksDose) {
    if (m.dose === UNCLEAR) return t('askFallback', lang);
    return t('askDoseAnswer', lang, { name: m.name, dose: m.dose });
  }

  const asksDays = includesAny(qNorm, [
    'how long', 'days', 'duration', 'for how',
    'எத்தனை நாள்', 'எவ்வளவு நாள்', 'कितने दिन', 'कितनी बार', 'अवधि',
  ]);
  if (asksDays) {
    if (m.days === UNCLEAR) return t('askFallback', lang);
    return t('askDaysAnswer', lang, { name: m.name, days: durationText(m.days, lang) });
  }

  const asksFood = includesAny(qNorm, [
    'before food', 'after food', 'before meal', 'after meal', 'food', 'meal', 'eat',
    'சாப்பாடு', 'சாப்பாட்டுக்கு', 'உணவு', 'खाना', 'खाने', 'भोजन',
  ]);
  const asksTime = includesAny(qNorm, [
    'when', 'what time', 'timing', 'morning', 'afternoon', 'night', 'dinner', 'breakfast', 'lunch',
    'எப்போது', 'நேரம்', 'காலை', 'மதியம்', 'இரவு', 'सुबह', 'दोपहर', 'रात', 'कब',
  ]);

  if (asksFood && asksTime) {
    if (m.times === UNCLEAR || m.food === UNCLEAR) return t('askFallback', lang);
    const hasRequestedNight = includesAny(qNorm, TIMES.night);
    if (hasRequestedNight && !m.times.includes('night')) return t('askFallback', lang);
    const hasRequestedMorning = includesAny(qNorm, TIMES.morning);
    if (hasRequestedMorning && !m.times.includes('morning')) return t('askFallback', lang);
    const hasRequestedAfternoon = includesAny(qNorm, TIMES.afternoon);
    if (hasRequestedAfternoon && !m.times.includes('afternoon')) return t('askFallback', lang);
    return t('askScheduleAnswer', lang, {
      name: m.name,
      times: scheduleTimeText(m.times, lang),
      food: t(m.food === 'before' ? 'beforeFood' : 'afterFood', lang),
    });
  }

  if (asksFood) {
    if (m.food === UNCLEAR) return t('askFallback', lang);
    return t('askFoodAnswer', lang, {
      name: m.name,
      food: t(m.food === 'before' ? 'beforeFood' : 'afterFood', lang),
    });
  }

  if (asksTime) {
    if (m.times === UNCLEAR) return t('askFallback', lang);
    return t('askWhenAnswer', lang, { name: m.name, times: timesText(m.times, lang) });
  }

  return t('askFallback', lang);
}
