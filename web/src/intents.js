// Very small keyword router for what the user says on the Home screen.
// Order matters: emergency (added in M4) is always checked first by the caller.
import { detectLanguageName } from './i18n.js';

const INTENTS = [
  {
    id: 'during',
    words: ['record', 'recording', 'during', 'doctor is here', 'start visit', 'பதிவு', 'ரெக்கார்ட்', 'ரிக்கார்ட்', 'रिकॉर्ड', 'रेकॉर्ड', 'दौरान'],
  },
  {
    id: 'after',
    words: ['what did the doctor say', 'doctor say', 'doctor said', 'recap', 'summary', 'after', 'tablet', 'medicine',
      'என்ன சொன்னார்', 'சொன்னார்', 'சுருக்கம்', 'மாத்திரை', 'क्या कहा', 'दवा', 'गोली', 'सारांश', 'बाद'],
  },
  {
    id: 'before',
    words: ['before', 'note', 'prepare', 'tell the doctor', 'முன்', 'குறிப்பு', 'पहले', 'नोट'],
  },
];

// Returns { type: 'language', lang } | { type: 'tab', tab } | { type: 'unknown' }
export function routeHome(text) {
  const lang = detectLanguageName(text);
  if (lang) return { type: 'language', lang };
  const s = (text || '').toLowerCase();
  for (const intent of INTENTS) {
    if (intent.words.some((w) => s.includes(w))) return { type: 'tab', tab: intent.id };
  }
  return { type: 'unknown' };
}
