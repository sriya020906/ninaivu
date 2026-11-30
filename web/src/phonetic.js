// Doctors say medicine names in English, but a ta-IN / hi-IN recognizer writes them in Tamil or Devanagari
// script with unpredictable spelling ("மெட்பார்மின்", "அட்டோர்வாஸ்டாட்டின்", "पैंटोप्राजोल").
// We romanise each Tamil/Devanagari word, reduce it to a phonetic key, and fuzzy-match it against the
// English medicine vocabulary. Matches are replaced with the English name so extraction AND the grounding
// check both see "metformin". Every replacement still comes from what was actually said, and the patient
// confirms each medicine by voice afterwards.
import { MEDICINES, displayMedName } from './lexicon.js';

// ---------- Romanisation ----------
const TA_CONS = {
  'க': 'k', 'ங': 'ng', 'ச': 's', 'ஞ': 'ny', 'ட': 't', 'ண': 'n', 'த': 't', 'ந': 'n', 'ப': 'p', 'ம': 'm',
  'ய': 'y', 'ர': 'r', 'ல': 'l', 'வ': 'v', 'ழ': 'l', 'ள': 'l', 'ற': 'r', 'ன': 'n', 'ஜ': 'j', 'ஷ': 'sh',
  'ஸ': 's', 'ஹ': 'h',
};
const TA_VOWEL = { 'அ': 'a', 'ஆ': 'aa', 'இ': 'i', 'ஈ': 'ii', 'உ': 'u', 'ஊ': 'uu', 'எ': 'e', 'ஏ': 'ee', 'ஐ': 'ai', 'ஒ': 'o', 'ஓ': 'oo', 'ஔ': 'au' };
const TA_SIGN = { 'ா': 'aa', 'ி': 'i', 'ீ': 'ii', 'ு': 'u', 'ூ': 'uu', 'ெ': 'e', 'ே': 'ee', 'ை': 'ai', 'ொ': 'o', 'ோ': 'oo', 'ௌ': 'au', '்': '' };

const HI_CONS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h',
};
const HI_VOWEL = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ii', 'उ': 'u', 'ऊ': 'uu', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऋ': 'ri' };
const HI_SIGN = { 'ा': 'aa', 'ि': 'i', 'ी': 'ii', 'ु': 'u', 'ू': 'uu', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', '्': '' };
const HI_NASAL = { 'ं': 'n', 'ँ': 'n', 'ः': 'h' };

export function romanize(word) {
  // Nukta letters (ज़, फ़) are read as their base letter; ஃப is the Tamil spelling of 'f'.
  const w = word.normalize('NFD').replace(/़/g, '').normalize('NFC').replace(/ஃப/g, 'ஃ');
  let out = '';
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    const cons = ch === 'ஃ' ? 'f' : TA_CONS[ch] ?? HI_CONS[ch];
    if (cons !== undefined) {
      const sign = TA_SIGN[w[i + 1]] ?? HI_SIGN[w[i + 1]];
      out += cons + (sign !== undefined ? sign : 'a'); // consonants carry an inherent 'a' unless marked
      if (sign !== undefined) i++;
      continue;
    }
    out += TA_VOWEL[ch] ?? HI_VOWEL[ch] ?? HI_NASAL[ch] ?? (/[a-z0-9]/i.test(ch) ? ch.toLowerCase() : '');
  }
  return out;
}

// ---------- Phonetic key ----------
// Tamil script does not distinguish k/g, t/d, p/b, s/j; English spelling has c/k/q, ph/f, x... so both sides
// are folded to the same small alphabet. Vowels are kept but simplified (they get cheap edit costs below).
export function phoneticKey(latin) {
  let s = latin.toLowerCase().replace(/[^a-z]/g, '');
  s = s.replace(/ph/g, 'f').replace(/gh/g, '').replace(/ck/g, 'k').replace(/q/g, 'k').replace(/x/g, 'ks')
    .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/z/g, 's').replace(/w/g, 'v')
    .replace(/sh|ch|j/g, 's').replace(/th|dh/g, 't').replace(/kh/g, 'k').replace(/bh/g, 'p')
    .replace(/g/g, 'k').replace(/d/g, 't').replace(/b/g, 'p').replace(/h/g, '')
    .replace(/y(?![aeiou])/g, 'i').replace(/ee|ii|ie|ea/g, 'i').replace(/oo|uu|ou/g, 'u').replace(/aa|ai|ay/g, 'a');
  s = s.replace(/(.)\1+/g, '$1'); // doubled letters (Tamil "ட்ட" etc.)
  return s.replace(/[aeiou]+$/, ''); // Tamil adds a final "u" ("டெஸ்ட்டு"); Hindi drops the final "a"
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
// Edit distance where vowel changes are cheap: spellings of loanwords differ mostly in vowels.
function distance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const va = VOWELS.has(a[i - 1]);
      const vb = VOWELS.has(b[j - 1]);
      const sub = a[i - 1] === b[j - 1] ? 0 : va && vb ? 0.3 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + (va ? 0.5 : 1), dp[i][j - 1] + (vb ? 0.5 : 1), dp[i - 1][j - 1] + sub);
    }
  }
  return dp[a.length][b.length];
}

export function similarity(a, b) {
  if (!a || !b) return 0;
  return 1 - distance(a, b) / Math.max(a.length, b.length);
}

// ---------- Vocabulary ----------
// Medicine names (and Latin-script brand aliases) by phonetic key.
const VOCAB = [];
for (const [key, aliases] of Object.entries(MEDICINES)) {
  const name = displayMedName(key);
  for (const form of [name, ...aliases.filter((a) => /^[a-z0-9 ]+$/i.test(a))]) {
    const k = phoneticKey(form);
    if (k.length >= 4) VOCAB.push({ key: k, name: name.toLowerCase() });
  }
}

// Short keys need a near-exact match; long drug names tolerate more spelling drift.
const threshold = (len) => (len <= 4 ? 0.95 : len <= 6 ? 0.8 : 0.72);

export function matchMedicine(word) {
  const key = phoneticKey(romanize(word));
  if (key.length < 4) return null;
  let best = null;
  for (const v of VOCAB) {
    if (Math.abs(v.key.length - key.length) > 4) continue;
    const sim = similarity(key, v.key);
    if (sim >= threshold(Math.min(key.length, v.key.length)) && (!best || sim > best.sim)) best = { name: v.name, sim };
  }
  return best;
}

const IS_SCRIPT = /^[஀-௿ऀ-ॿ]+$/;
const SUFFIX = /(ை|க்கு|ஐ|ஆல்|ும்|को|का|की|के)$/u;
const matchWord = (w) => matchMedicine(w) || matchMedicine(w.replace(SUFFIX, ''));

// Replaces Tamil/Devanagari spellings of English medicine names with the English name (lower-case).
// Also joins two adjacent words, because recognizers often split names ("மெட் ஃபார்மின்").
export function canonicalizeMedicines(text) {
  if (!text || !/[஀-௿ऀ-ॿ]/.test(text)) return text;
  const parts = text.split(/(\s+)/); // keeps whitespace so the rest of the text is unchanged
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    const w = parts[i];
    if (!IS_SCRIPT.test(w)) { out.push(w); continue; }
    const single = matchWord(w);
    const nextWord = parts[i + 2];
    const joined = nextWord && IS_SCRIPT.test(nextWord) ? matchWord(w + nextWord) : null;
    if (joined && (!single || joined.sim > single.sim) && !matchWord(nextWord)) {
      out.push(joined.name);
      i += 2; // skip the separator and the next word
    } else {
      out.push(single ? single.name : w);
    }
  }
  return out.join('');
}
