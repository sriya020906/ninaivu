// Offline (no-key) extraction, LLM-output normalisation, and the grounding check.
//
// Internal recap shape:
// {
//   medicines: [{ name, dose, times, food, days }]   name/dose: string | 'unclear'
//                                                    times: ['morning'|'afternoon'|'night'] | 'unclear'
//                                                    food: 'before'|'after'|'unclear'
//                                                    days: { n, unit } | 'unclear'
//   tests: [string], testSchedules: [{ test, date: { type:'date', day, month } }]
//   warningSigns: [string], nextVisit: { type:'date', day, month } | { type:'after', n, unit } | 'unclear'
// }
import { canonicalizeMedicines } from './phonetic.js';
import { MEDICINES, TIMES, FOOD, UNSURE, MONTHS, UNITS, TESTS, WARNINGS, CONDITIONAL, NUMBER_WORDS, displayMedName } from './lexicon.js';

export const UNCLEAR = 'unclear';

// ---------- text helpers ----------
const isLatin = (s) => /^[\x00-\x7f]+$/.test(s);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Latin aliases match whole words; Tamil/Devanagari aliases only need a boundary before them,
// because Tamil and Hindi attach suffixes ("மெட்ஃபார்மினை", "रात को").
function aliasPattern(alias) {
  const a = esc(alias);
  return isLatin(alias) ? `(?<![\\p{L}\\p{N}])${a}(?![\\p{L}])` : `(?<![\\p{L}\\p{M}])${a}`;
}
const reCache = new Map();
function aliasRe(alias, flags = 'gu') {
  const k = alias + '|' + flags;
  if (!reCache.has(k)) reCache.set(k, new RegExp(aliasPattern(alias), flags));
  return reCache.get(k);
}
const has = (text, alias) => aliasRe(alias, 'u').test(text);
const hasAny = (text, aliases) => aliases.some((a) => has(text, a));
const altOf = (aliases) => [...aliases].sort((a, b) => b.length - a.length).map(aliasPattern).join('|');

const NUMBER_KEYS = Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length);

// Lower-case, digits for number words, "500mg" -> "500 mg", all mg spellings -> "mg".
export function normalize(text) {
  // English medicine names written in Tamil/Devanagari script -> English (see phonetic.js).
  let s = ` ${canonicalizeMedicines(text || '').toLowerCase()} `;
  s = s.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  s = s.replace(/milligrams?|मिलीग्राम|मि\.ग्रा\.?|एम\.? ?जी|எம்\.? ?ஜி|மி\.கி\.?|மில்லிகிராம்|மில்லி கிராம்/g, ' mg');
  // "ml" only right after a number: Hindi "मिली" also means "got".
  s = s.replace(/(\d)\s*(?:மில்லி|எம்\.? ?எல்|मिली|एम\.? ?एल)(?![\p{L}\p{M}])/gu, '$1 ml');
  for (const w of NUMBER_KEYS) {
    s = s.replace(new RegExp(`(?<![\\p{L}\\p{M}])${esc(w)}(?![\\p{L}\\p{M}])`, 'gu'), String(NUMBER_WORDS[w]));
  }
  s = s.replace(/(\d)\s*(mg|mcg|ml)(?![a-z])/g, '$1 $2');
  s = s.replace(/(\d+)(st|nd|rd|th)(?![a-z])/g, '$1');
  return s.replace(/\s+/g, ' ');
}

const hasNumber = (text, n) => new RegExp(`(?<![\\d.])${esc(String(n))}(?![\\d])`).test(text);

// ---------- small parsers (also used for the patient's spoken answers) ----------
const UNIT_RE = new RegExp(
  `(\\d+)\\s*(${Object.values(UNITS).flat().sort((a, b) => b.length - a.length).map(aliasPattern).join('|')})`,
  'gu'
);
function unitKey(word) {
  return Object.keys(UNITS).find((k) => UNITS[k].includes(word)) || 'day';
}

const MONTH_ALT = altOf(MONTHS.flat());
const DATE_DM = new RegExp(`(?<!\\d)(\\d{1,2})\\s*(?:of\\s+)?(${MONTH_ALT})`, 'u');
const DATE_MD = new RegExp(`(${MONTH_ALT})\\s*(\\d{1,2})(?!\\d)`, 'u');
const DATE_DM_ALL = new RegExp(DATE_DM.source, 'gu');
const DATE_MD_ALL = new RegExp(DATE_MD.source, 'gu');
const monthIndex = (word) => MONTHS.findIndex((m) => m.includes(word));

function dateMatches(text) {
  const s = normalize(text);
  const found = [];
  for (const [pattern, dayGroup, monthGroup] of [[DATE_DM_ALL, 1, 2], [DATE_MD_ALL, 2, 1]]) {
    pattern.lastIndex = 0;
    for (const m of s.matchAll(pattern)) {
      const day = Number(m[dayGroup]);
      const month = monthIndex(m[monthGroup]);
      if (day >= 1 && day <= 31 && month >= 0) found.push({ type: 'date', day, month, index: m.index });
    }
  }
  return found.sort((a, b) => a.index - b.index);
}

export function parseDate(text) {
  const { index, ...date } = dateMatches(text)[0] || {};
  return date.type ? date : null;
}

export function parseDuration(text) {
  const s = normalize(text);
  const m = [...s.matchAll(UNIT_RE)][0];
  return m ? { n: +m[1], unit: unitKey(m[2]) } : null;
}

export function parseVisit(text) {
  const d = parseDate(text);
  if (d) return d;
  const dur = parseDuration(text);
  return dur ? { type: 'after', ...dur } : null;
}

const DOSE_RE = /(\d+(?:\.\d+)?)\s*(mg|mcg|ml|units?|iu)(?![a-z])/;
const TAB_RE = /(\d+|half|அரை|आधी|आधा|हाफ|ஹாஃப்)\s*(tablets?|tabs?|capsules?|மாத்திரை|டேப்லெட்|டேப்லட்|டாப்லெட்|டேப்ளெட்|கேப்ஸ்யூல்|गोली|गोलियां|गोलियाँ|टैबलेट|टेबलेट|कैप्सूल)/u;

export function parseDose(text) {
  const s = normalize(text);
  let m = s.match(DOSE_RE);
  if (m) return `${m[1]} ${m[2].replace(/^units?$/, 'units')}`;
  m = s.match(TAB_RE);
  if (m) {
    const half = /half|அரை|आध/.test(m[1]);
    return half ? 'half tablet' : `${m[1]} tablet${m[1] === '1' ? '' : 's'}`;
  }
  return null;
}

export function parseTimes(text) {
  const s = normalize(text);
  return Object.keys(TIMES).filter((k) => hasAny(s, TIMES[k]));
}

const FOOD_SHORT = {
  before: ['before', 'munnadi', 'munnaadi', 'pehle', 'முன்', 'முன்னாடி', 'पहले', 'empty stomach', 'खाली पेट'],
  after: ['after', 'pinnadi', 'apram', 'baad', 'பின்', 'பிறகு', 'அப்புறம்', 'பின்னாடி', 'बाद'],
};

// For a full transcript use the strict phrases; for a short answer ("after food", "பிறகு") accept short words.
export function parseFood(text, { short = false } = {}) {
  const s = normalize(text);
  const lists = short ? { before: [...FOOD.before, ...FOOD_SHORT.before], after: [...FOOD.after, ...FOOD_SHORT.after] } : FOOD;
  const b = hasAny(s, lists.before);
  const a = hasAny(s, lists.after);
  if (a && !b) return 'after';
  if (b && !a) return 'before';
  return null;
}

export const isUnsure = (text) => hasAny(normalize(text), UNSURE);

// ---------- offline extractor ----------
const NOT_A_DRUG = new Set(['take', 'takes', 'tablet', 'tablets', 'give', 'have', 'with', 'also', 'then', 'dose', 'syrup',
  'capsule', 'about', 'daily', 'morning', 'night', 'after', 'before', 'food', 'every', 'only', 'continue', 'start', 'this', 'that']);
const VISIT_CUES = ['come back', 'come again', 'return', 'review', 'next visit', 'follow up', 'follow-up', 'see me', 'visit again',
  'meet me', 'வாருங்கள்', 'வாங்க', 'வரவும்', 'வர வேண்டும்', 'வரணும்', 'வந்து பாருங்க', 'आना', 'आइए', 'आएं', 'आइये', 'दिखाना', 'दिखाएं', 'फिर से आ',
  // English cues as the ta-IN / hi-IN recognizer writes them
  'கம் பேக்', 'ரிவ்யூ', 'ரிவியூ', 'ஃபாலோ அப்', 'பாலோ அப்', 'நெக்ஸ்ட் விசிட்', 'रिव्यू', 'फॉलो अप', 'फ़ॉलो अप', 'नेक्स्ट विजिट', 'कम बैक'];
const SENTENCE_END = /[.?!।\n]/;

function findMentions(s) {
  const found = [];
  for (const [key, aliases] of Object.entries(MEDICINES)) {
    for (const a of aliases) {
      for (const m of s.matchAll(aliasRe(a))) found.push({ name: displayMedName(key), start: m.index, end: m.index + m[0].length });
    }
  }
  // Unknown drug names said with a dose: "take Glucobay 50 mg"
  for (const m of s.matchAll(/(?<![\p{L}])([a-z]{4,})\s+\d+(?:\.\d+)?\s*(?:mg|mcg|ml)(?![a-z])/gu)) {
    if (NOT_A_DRUG.has(m[1])) continue;
    found.push({ name: m[1][0].toUpperCase() + m[1].slice(1), start: m.index, end: m.index + m[1].length });
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const f of found) if (!out.length || f.start >= out[out.length - 1].end) out.push(f);
  return out;
}

function sentenceStart(s, idx, floor) {
  let i = idx;
  while (i > floor && !SENTENCE_END.test(s[i - 1])) i--;
  return i;
}

function nearVisitCue(s, idx, len) {
  const around = s.slice(Math.max(0, idx - 40), idx + len + 25);
  return hasAny(around, VISIT_CUES);
}

function cueIndex(text, cues) {
  const s = normalize(text);
  const found = cues.map((cue) => s.indexOf(normalize(cue).trim())).filter((idx) => idx >= 0);
  return found.length ? Math.min(...found) : -1;
}

function closestDate(text, anchor) {
  const dates = dateMatches(text);
  if (!dates.length) return null;
  const date = dates.reduce((best, current) =>
    Math.abs(current.index - anchor) < Math.abs(best.index - anchor) ? current : best
  );
  const { index, ...value } = date;
  return value;
}

function explicitNextVisit(transcript) {
  for (const clause of normalize(transcript).split(SENTENCE_END)) {
    const at = cueIndex(clause, VISIT_CUES);
    if (at < 0) continue;
    const date = closestDate(clause, at);
    if (date) return date;
    const duration = parseDuration(clause);
    if (duration) return { type: 'after', ...duration };
  }
  return null;
}

function testLabel(test, alias) {
  if (test !== 'scan') return test;
  const labels = {
    'computed tomography': 'CT scan',
    'magnetic resonance imaging': 'MRI scan',
    'ultrasound': 'Ultrasound',
    'sonogram': 'Ultrasound',
    'mri scan': 'MRI scan',
    'ct scan': 'CT scan',
    'pet scan': 'PET scan',
    'mri': 'MRI',
    'ct': 'CT',
    'pet': 'PET scan',
    'scan': 'Scan',
    'அல்ட்ராசவுண்ட்': 'Ultrasound',
    'ஸ்கேன்': 'Scan',
    'अल्ट्रासाउंड': 'Ultrasound',
    'स्कैन': 'Scan',
  };
  return labels[alias] || test;
}

function testsInTranscript(text) {
  return Object.keys(TESTS).filter((test) => hasAny(text, [test.toLowerCase(), ...TESTS[test]]));
}

function extractTestSchedules(tests, transcript) {
  const schedules = [];
  for (const clause of normalize(transcript).split(SENTENCE_END)) {
    for (const test of tests) {
      const aliases = [test, ...(TESTS[test] || [])].map((x) => normalize(x).trim()).sort((a, b) => b.length - a.length);
      const mentions = aliases
        .map((alias) => ({ alias, match: clause.match(aliasRe(alias, 'u')) }))
        .filter((entry) => entry.match)
        .sort((a, b) => a.match.index - b.match.index || b.alias.length - a.alias.length);
      if (!mentions.length) continue;
      const date = closestDate(clause, mentions[0].match.index);
      if (!date) continue;
      const label = testLabel(test, mentions[0].alias);
      if (!schedules.some((x) => x.test === label && x.date.day === date.day && x.date.month === date.month)) {
        schedules.push({ test: label, date });
      }
    }
  }
  return schedules;
}

function durationIn(seg) {
  for (const m of seg.matchAll(UNIT_RE)) {
    if (nearVisitCue(seg, m.index, m[0].length)) continue;
    return { n: +m[1], unit: unitKey(m[2]) };
  }
  return null;
}

export function extractRules(transcript) {
  const s = normalize(transcript);
  const mentions = findMentions(s);

  // Group mentions of the same medicine; each mention owns text up to the next different medicine (max 220 chars).
  const meds = new Map();
  mentions.forEach((m, i) => {
    let prevEnd = 0;
    for (let j = i - 1; j >= 0; j--) if (mentions[j].name !== m.name) { prevEnd = mentions[j].end; break; }
    const next = mentions.slice(i + 1).find((x) => x.name !== m.name);
    const from = sentenceStart(s, m.start, prevEnd);
    const to = Math.min(next ? next.start : s.length, m.end + 220);
    const seg = s.slice(from, to);
    meds.set(m.name, (meds.get(m.name) || '') + ' ' + seg);
  });

  const medicines = [...meds.entries()].map(([name, seg]) => {
    const times = parseTimes(seg);
    return {
      name,
      dose: parseDose(seg) || UNCLEAR,
      times: times.length ? times : UNCLEAR,
      food: parseFood(seg) || UNCLEAR,
      days: durationIn(seg) || UNCLEAR,
    };
  });

  const tests = testsInTranscript(s);

  const clauses = s.split(SENTENCE_END);
  const warningSigns = [];
  for (const c of clauses) {
    if (!CONDITIONAL.some((w) => c.includes(w))) continue;
    for (const [k, aliases] of Object.entries(WARNINGS)) if (hasAny(c, aliases) && !warningSigns.includes(k)) warningSigns.push(k);
  }

  const nextVisit = explicitNextVisit(s);

  return {
    medicines,
    tests,
    testSchedules: extractTestSchedules(tests, transcript),
    warningSigns,
    nextVisit: nextVisit || UNCLEAR,
  };
}

// ---------- LLM output -> internal shape ----------
function medKeyFor(name) {
  const n = String(name || '').toLowerCase().trim();
  if (!n || n === UNCLEAR) return null;
  for (const [key, aliases] of Object.entries(MEDICINES)) {
    if (displayMedName(key).toLowerCase() === n || aliases.some((a) => n === a || n.startsWith(a + ' '))) return displayMedName(key);
  }
  return null;
}

const asKey = (value, table) => {
  const v = String(value || '').toLowerCase();
  if (table[v]) return v;
  return Object.keys(table).find((k) => k.toLowerCase() === v || table[k].some((a) => v.includes(a))) || null;
};

export function fromLLM(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const medicines = (Array.isArray(r.medicines) ? r.medicines : []).map((m) => {
    const name = medKeyFor(m?.name) || (m?.name && m.name !== UNCLEAR ? String(m.name).trim() : UNCLEAR);
    const times = (Array.isArray(m?.times) ? m.times : [])
      .map((x) => asKey(x, TIMES) || parseTimes(String(x))[0])
      .filter(Boolean);
    const food = /before|empty/i.test(m?.food) ? 'before' : /after|with/i.test(m?.food) ? 'after' : UNCLEAR;
    const daysStr = String(m?.days ?? '');
    const days = parseDuration(daysStr) || (/^\d+$/.test(daysStr.trim()) ? { n: +daysStr, unit: 'day' } : UNCLEAR);
    return { name, dose: parseDose(String(m?.dose || '')) || UNCLEAR, times: times.length ? [...new Set(times)] : UNCLEAR, food, days };
  });
  const list = (x) => (Array.isArray(x) ? x.map(String).filter((s) => s && s !== UNCLEAR) : []);
  return {
    medicines,
    tests: list(r.tests).map((x) => asKey(x, TESTS) || x),
    testSchedules: [],
    warningSigns: list(r.warningSigns).map((x) => asKey(x, WARNINGS) || x),
    nextVisit: (r.nextVisit && r.nextVisit !== UNCLEAR && parseVisit(String(r.nextVisit))) || UNCLEAR,
  };
}

// ---------- Grounding check ----------
// Every key value must be supported by the transcript; otherwise it becomes 'unclear' (or is dropped for lists).
export function ground(data, transcript) {
  const s = normalize(transcript);

  const nameOk = (name) => {
    if (name === UNCLEAR) return false;
    const key = Object.keys(MEDICINES).find((k) => displayMedName(k) === name);
    return key ? hasAny(s, MEDICINES[key]) : s.includes(name.toLowerCase());
  };

  const medicines = data.medicines.map((m) => {
    const doseNum = m.dose !== UNCLEAR && (m.dose.match(/\d+(?:\.\d+)?/) || [])[0];
    const doseOk = m.dose !== UNCLEAR && (doseNum ? hasNumber(s, doseNum) : /half|அரை|आध/.test(s));
    const times = m.times === UNCLEAR ? [] : m.times.filter((t) => TIMES[t] && hasAny(s, TIMES[t]));
    const foodOk = m.food !== UNCLEAR && FOOD[m.food] && hasAny(s, FOOD[m.food]);
    const daysOk = m.days !== UNCLEAR && hasNumber(s, m.days.n) && hasAny(s, UNITS[m.days.unit] || []);
    return {
      name: nameOk(m.name) ? m.name : UNCLEAR,
      dose: doseOk ? m.dose : UNCLEAR,
      times: times.length ? times : UNCLEAR,
      food: foodOk ? m.food : UNCLEAR,
      days: daysOk ? m.days : UNCLEAR,
    };
  });

  const listOk = (items, table) =>
    items.filter((x) => (table[x] ? hasAny(s, [String(x).toLowerCase(), ...table[x]]) : s.includes(String(x).toLowerCase())));

  let nextVisit = data.nextVisit;
  const transcriptVisit = explicitNextVisit(transcript);
  if (nextVisit !== UNCLEAR && (
    !transcriptVisit ||
    nextVisit.type !== transcriptVisit.type ||
    (nextVisit.type === 'date'
      ? nextVisit.day !== transcriptVisit.day || nextVisit.month !== transcriptVisit.month
      : nextVisit.n !== transcriptVisit.n || nextVisit.unit !== transcriptVisit.unit)
  )) nextVisit = UNCLEAR;
  const tests = [...new Set([...listOk(data.tests, TESTS), ...testsInTranscript(s)])];

  return {
    medicines,
    tests,
    testSchedules: extractTestSchedules(tests, transcript),
    warningSigns: [...new Set(listOk(data.warningSigns, WARNINGS))],
    nextVisit,
  };
}

export function isEmptyRecap(d) {
  return !d.medicines.length && !d.tests.length && !(d.testSchedules || []).length &&
    d.nextVisit === UNCLEAR && !d.warningSigns.length;
}
