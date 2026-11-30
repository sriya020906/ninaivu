// Turns a confirmed recap into short sentences in the chosen language (templates, no AI),
// always ending with the fixed safety line.
import { t, AND, TIME_LABELS, EN_TIME_PHRASE, EN_MEAL, MONTH_LABELS, UNIT_LABELS, WARNING_LABELS } from './i18n.js';
import { UNCLEAR } from './extract.js';

const joinList = (items, lang) =>
  items.length <= 1 ? items.join('') : items.slice(0, -1).join(', ') + AND[lang] + items[items.length - 1];

export function durationText(d, lang) {
  const labels = UNIT_LABELS[d.unit]?.[lang] || UNIT_LABELS.day[lang];
  return `${d.n} ${d.n === 1 ? labels[0] : labels[1]}`;
}

export function visitText(v, lang) {
  if (!v || v === UNCLEAR) return null;
  if (v.type === 'date') return `${v.day} ${MONTH_LABELS[lang][v.month] ?? ''}`.trim();
  return durationText(v, lang);
}

export function timesText(times, lang) {
  if (times === UNCLEAR) return null;
  return joinList(times.map((x) => TIME_LABELS[x]?.[lang] || x), lang);
}

export const warningText = (w, lang) => WARNING_LABELS[w]?.[lang] || w;

export function testScheduleLine(schedule, lang) {
  return t('rTestSchedule', lang, {
    test: schedule.test,
    date: visitText(schedule.date, lang),
  });
}

function whenPart(m, lang) {
  const times = m.times === UNCLEAR ? null : m.times;
  const food = m.food === UNCLEAR ? null : m.food;
  if (lang === 'en') {
    if (times && food) return ` ${food} ${joinList(times.map((x) => EN_MEAL[x]), 'en')}`;
    if (times) return ` ${joinList(times.map((x) => EN_TIME_PHRASE[x]), 'en')}`;
    if (food) return ` ${food} food`;
    return '';
  }
  const parts = [];
  if (times) parts.push(timesText(times, lang));
  if (food) parts.push(t(food === 'before' ? 'beforeFood' : 'afterFood', lang));
  return parts.length ? ` — ${parts.join(', ')},` : '';
}

function daysPart(m, lang) {
  if (m.days === UNCLEAR) return '';
  const d = durationText(m.days, lang);
  return lang === 'en' ? ` for ${d}` : lang === 'hi' ? ` ${d} तक` : ` ${d}`;
}

export function medicineSentence(m, lang) {
  const out = [];
  out.push(
    t('rTake', lang, {
      name: m.name,
      dose: m.dose === UNCLEAR ? '' : ` ${m.dose}`,
      when: whenPart(m, lang),
      days: daysPart(m, lang),
    }).replace(/,\s*(எடுத்துக்கொள்ளுங்கள்|लें)/, ' $1')
  );
  return out.join(' ');
}

// The sentences for one medicine, including "ask your doctor" lines for unclear parts.
export function medicineLines(m, lang) {
  if (m.name === UNCLEAR) return [t('rNameUnclear', lang)];
  if (m.unconfirmed) return [t('rUnconfirmed', lang, { name: m.name })];
  const lines = [medicineSentence(m, lang)];
  if (m.dose === UNCLEAR) lines.push(t('rDoseUnclear', lang, { name: m.name }));
  if (m.times === UNCLEAR) lines.push(t('rTimesUnclear', lang, { name: m.name }));
  if (m.food === UNCLEAR) lines.push(t('rFoodUnclear', lang, { name: m.name }));
  return lines;
}

export function visitLine(v, lang) {
  if (!v || v === UNCLEAR) return t('rVisitUnclear', lang);
  return t(v.type === 'date' ? 'rVisitDate' : 'rVisitAfter', lang, { x: visitText(v, lang) });
}

export function buildRecapText(d, lang) {
  const lines = [];
  d.medicines.forEach((m) => lines.push(...medicineLines(m, lang)));
  if (d.tests.length) lines.push(t('rTests', lang, { x: joinList(d.tests, lang) }));
  (d.testSchedules || []).forEach((schedule) => lines.push(testScheduleLine(schedule, lang)));
  lines.push(visitLine(d.nextVisit, lang));
  if (d.warningSigns.length) lines.push(t('rWarnings', lang, { x: joinList(d.warningSigns.map((w) => warningText(w, lang)), lang) }));
  lines.push(t('safetyClose', lang)); // fixed, never AI-generated
  return lines.join(' ');
}
