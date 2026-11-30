import { normalize } from './extract.js';

const SIGNS = [
  {
    id: 'chestPain',
    phrases: [
      'chest pain', 'chest tightness', 'pressure in my chest', 'tightness in my chest',
      'my chest hurts', 'chest hurts', 'my chest is hurting', 'chest is hurting',
      'மார்பு வலி', 'நெஞ்சு வலி', 'நெஞ்சுவலி',
      'सीने में दर्द', 'छाती में दर्द',
      // English words as the ta-IN / hi-IN recognizer writes them
      'செஸ்ட் பெயின்', 'செஸ்ட் பெய்ன்', 'நெஞ்சு பெயின்', 'चेस्ट पेन', 'चेस्ट में दर्द',
    ],
  },
  {
    id: 'breathless',
    phrases: [
      "can't breathe", 'cannot breathe', 'cannot catch my breath', "can't catch my breath",
      'difficulty breathing', 'trouble breathing', 'shortness of breath', 'short of breath', 'breathing difficulty',
      'மூச்சுத் திணறல்', 'மூச்சு திணறல்', 'மூச்சு விட முடியவில்லை', 'சுவாசிக்க முடியவில்லை',
      'सांस लेने में तकलीफ', 'साँस लेने में तकलीफ', 'सांस नहीं ले पा रहा', 'सांस नहीं ले पा रही',
      'सांस नहीं आ रही', 'साँस नहीं आ रही',
      'பிரீத் பண்ண முடியல', 'ப்ரீத் பண்ண முடியல', 'மூச்சு விட முடியல', 'ब्रीद नहीं कर पा रहा', 'ब्रीदिंग प्रॉब्लम',
    ],
  },
  {
    id: 'unconscious',
    phrases: [
      'unconscious', 'passed out', 'not waking up', 'not responding', 'unresponsive', 'lost consciousness',
      'சுயநினைவின்றி', 'நினைவிழந்த', 'நினைவில்லாமல்',
      'बेहोश', 'होश में नहीं', 'होश नहीं आ रहा', 'जवाब नहीं दे रहा',
    ],
  },
  {
    id: 'bleeding',
    phrases: [
      'severe bleeding', 'heavy bleeding', 'bleeding heavily', 'bleeding a lot',
      "bleeding won't stop", 'bleeding that will not stop', "can't stop bleeding", 'bleeding profusely',
      'அதிக ரத்தப்போக்கு', 'அதிக இரத்தப்போக்கு', 'ரத்தம் நிற்கவில்லை', 'இரத்தம் நிற்கவில்லை',
      'बहुत खून बह रहा', 'खून नहीं रुक रहा', 'तेज रक्तस्राव', 'तेज़ रक्तस्राव',
      'நிறைய ப்ளீடிங்', 'ப்ளீடிங் நிக்கல', 'ரத்தம் நிக்கல', 'बहुत ब्लीडिंग', 'ब्लीडिंग नहीं रुक रही',
    ],
  },
  {
    id: 'strokeSigns',
    phrases: [
      'face drooping', 'one side of my face is drooping', 'one-sided weakness',
      'face is drooping',       'weakness on one side', 'sudden weakness on one side', 'one arm is weak', 'arm weakness on one side',
      'slurred speech', 'speech is slurred',
      'suddenly cannot speak', "suddenly can't speak",
      'முகம் கோணல்', 'முகம் ஒரு பக்கம் இழுத்தல்', 'ஒரு பக்கம் பலவீனம்', 'திடீரென பேச முடியவில்லை',
      'चेहरा टेढ़ा', 'चेहरे का एक तरफ लटकना', 'एक तरफ कमजोरी', 'अचानक बोल नहीं पा रहा',
      'अचानक बोल नहीं पा रही', 'लड़खड़ाती बोली',
    ],
  },
];

// Added: the spec lists "accident" as an emergency word.
SIGNS.push({
  id: 'accident',
  phrases: [
    'accident', 'had an accident', 'road accident', 'got hit', 'hit by a', 'fell down', 'fallen down', 'bad fall',
    'விபத்து', 'ஆக்ஸிடென்ட்', 'ஆக்சிடென்ட்', 'ஆக்சிடெண்ட்', 'கீழே விழுந்துட்டாங்க', 'கீழே விழுந்தார்',
    'दुर्घटना', 'एक्सीडेंट', 'एक्सिडेंट', 'हादसा', 'गिर गए', 'गिर गया', 'गिर गई',
  ],
});

const HYPOTHETICAL = [
  /\bwhat if\b/u,
  /\bif (?:someone|anyone|a person|a patient|they have|i had|you have|you experience|you develop|you notice|chest pain|breathing becomes difficult)\b/u,
  /\b(?:hypothetically|suppose|imagine|for example|in theory)\b/u,
  /\b(?:if .*? (?:happens|occurs|develops))\b/u,
  /(?:எடுத்துக்கொண்டால்|ஒருவருக்கு இருந்தால்|கற்பனையாக)/u,
  /(?:अगर किसी|यदि किसी|मान लीजिए|कल्पना करें)/u,
];

const EDUCATIONAL = [
  /\bwhat causes\b/u,
  /\b(?:symptoms|warning signs|signs) of\b/u,
  /\bstroke (?:warning )?signs?\b/u,
  /\bhow (?:to treat|is .{1,35} treated)\b/u,
  /\bwhat is\b/u,
  /\b(?:do you have|does (?:he|she|the patient) have|is there|are there|can (?:i|you|chest pain)|should (?:i|you))\b/u,
  /\b(?:what|why|how|when)\b/u,
  /(?:என்ன|எப்படி|உண்டா|இருக்கிறதா|வேண்டுமா)/u,
  /(?:क्या|क्यों|कैसे|है क्या|होता है)/u,
  /(?:அறிகுறிகள்|எச்சரிக்கை அறிகுறிகள்).{0,24}(?:என்ன|எவை)/u,
  /(?:लक्षण|चेतावनी के संकेत).{0,24}(?:क्या|कौन से)/u,
];

function isNegated(text, start, end) {
  const before = text.slice(Math.max(0, start - 45), start);
  const after = text.slice(end, end + 30);
  if (/\b(?:no|not|never|without|denies|deny|don't have|do not have|doesn't have|didn't have|haven't got|hasn't got|have not had|haven't had|don't feel|do not feel|not experiencing)\s+(?:any\s+)?$/u.test(before)) {
    return true;
  }
  return /^\s*(?:(?:is|are|was|were)\s+)?(?:not|no|n't)\b/u.test(after) ||
    /^\s*(?:இல்லை|இல்ல|இல்லையென|नहीं|नही|नहीं है|नही है)/u.test(after);
}

function isHypothetical(text) {
  return HYPOTHETICAL.some((pattern) => pattern.test(text));
}

function hasPatientReport(text) {
  return /\b(?:i have|i am having|i'm having|i am experiencing|i feel|i can't|i cannot|what should i do about|should i be worried about|my (?:chest|breathing|face|arm|father|mother|child|husband|wife)|(?:he|she|they|the patient) has|someone here has)\b/u.test(text) ||
    /(?:எனக்கு|என் .{1,15}(?:வலி|மூச்சு|முகம்)|இப்போது எனக்கு|இவர் .{1,15}(?:நினைவிழந்த|மயக்கம்))/u.test(text) ||
    /(?:मुझे|मेरे .{1,15}(?:सीने|चेहरे|हाथ)|अभी .{1,15}(?:बेहोश|दर्द|कमजोरी))/u.test(text);
}

function isEducational(text) {
  return EDUCATIONAL.some((pattern) => pattern.test(text)) && !hasPatientReport(text);
}

export function detectEmergency(text) {
  const normalized = normalize(text);
  if (!normalized.trim()) return null;

  for (const sentence of normalized.split(/[.!?।\n]+/)) {
    for (const sign of SIGNS) {
      for (const phrase of sign.phrases) {
        const normalizedPhrase = normalize(phrase).trim();
        const index = sentence.indexOf(normalizedPhrase);
        if (index < 0 || isNegated(sentence, index, index + normalizedPhrase.length)) continue;
        if (isHypothetical(sentence) || isEducational(sentence)) continue;
        return sign.id;
      }
    }
  }
  return null;
}

export function monitorEmergencyInput(text, onDetected) {
  const sign = detectEmergency(text);
  if (!sign) return false;
  onDetected?.(sign);
  return true;
}
