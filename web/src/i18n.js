// All UI strings and fixed safety lines for English, Tamil and Hindi live here.
// Medicine names are never translated: they stay in English inside every language.

export const LANGS = {
  en: { label: 'English', speech: 'en-IN', native: 'English' },
  ta: { label: 'Tamil', speech: 'ta-IN', native: 'தமிழ்' },
  hi: { label: 'Hindi', speech: 'hi-IN', native: 'हिन्दी' },
};

// Words a user might say to pick a language (matched in any recognizer language).
export const LANG_ALIASES = {
  en: ['english', 'inglish', 'angrezi', 'ஆங்கிலம்', 'इंग्लिश', 'अंग्रेज़ी', 'अंग्रेजी'],
  ta: ['tamil', 'thamizh', 'tamizh', 'தமிழ்', 'தமிழ', 'तमिल'],
  hi: ['hindi', 'இந்தி', 'ஹிந்தி', 'हिंदी', 'हिन्दी'],
};

const S = {
  appTagline: {
    en: 'Remembers what the doctor said',
    ta: 'மருத்துவர் சொன்னதை நினைவில் வைக்கும்',
    hi: 'डॉक्टर ने जो कहा, वह याद रखे',
  },
  howCanIHelp: {
    en: 'How can I help?',
    ta: 'நான் எப்படி உதவலாம்?',
    hi: 'मैं आपकी कैसे मदद करूँ?',
  },
  homeHint: {
    en: 'Say “record my visit”, “what did the doctor say”, or tap a button below.',
    ta: '“பதிவு செய்” அல்லது “மருத்துவர் என்ன சொன்னார்” என்று சொல்லுங்கள், அல்லது கீழே தட்டவும்.',
    hi: '“मुलाक़ात रिकॉर्ड करो” या “डॉक्टर ने क्या कहा” बोलें, या नीचे बटन दबाएँ।',
  },
  chooseLanguage: {
    en: 'Tap or say your language',
    ta: 'உங்கள் மொழியைத் தட்டவும் அல்லது சொல்லவும்',
    hi: 'अपनी भाषा दबाएँ या बोलें',
  },
  languageSet: {
    en: 'I will speak in English.',
    ta: 'நான் தமிழில் பேசுவேன்.',
    hi: 'मैं हिन्दी में बोलूँगी।',
  },
  tapToSpeak: { en: 'Tap to speak', ta: 'பேச தட்டவும்', hi: 'बोलने के लिए दबाएँ' },
  listening: { en: 'Listening…', ta: 'கேட்கிறேன்…', hi: 'सुन रही हूँ…' },
  speaking: { en: 'Speaking…', ta: 'பேசுகிறேன்…', hi: 'बोल रही हूँ…' },
  stop: { en: 'Stop', ta: 'நிறுத்து', hi: 'रोकें' },
  youSaid: { en: 'You said', ta: 'நீங்கள் சொன்னது', hi: 'आपने कहा' },
  ninaivuSays: { en: 'Ninaivu', ta: 'நினைவு', hi: 'निनैवु' },
  slowSpeech: { en: 'Speak slowly', ta: 'மெதுவாகப் பேசு', hi: 'धीरे बोलें' },
  replay: { en: 'Say it again', ta: 'மீண்டும் சொல்', hi: 'फिर से बोलें' },
  tabBefore: { en: 'Before visit', ta: 'சந்திப்புக்கு முன்', hi: 'मुलाक़ात से पहले' },
  tabDuring: { en: 'During visit', ta: 'சந்திப்பின் போது', hi: 'मुलाक़ात के दौरान' },
  tabAfter: { en: 'After visit', ta: 'சந்திப்புக்குப் பின்', hi: 'मुलाक़ात के बाद' },
  home: { en: 'Home', ta: 'முகப்பு', hi: 'होम' },
  footer: {
    en: 'Not a doctor or emergency service. Call 112 for emergencies.',
    ta: 'இது மருத்துவர் அல்ல, அவசர சேவையும் அல்ல. அவசரத்திற்கு 112 அழைக்கவும்.',
    hi: 'यह डॉक्टर या आपातकालीन सेवा नहीं है। आपात स्थिति में 112 पर कॉल करें।',
  },
  noRecognition: {
    en: 'This browser cannot hear speech. Please use Chrome or Edge. You can still tap the buttons.',
    ta: 'இந்த உலாவியால் பேச்சைக் கேட்க முடியாது. Chrome அல்லது Edge பயன்படுத்தவும். பொத்தான்களைத் தட்டியும் பயன்படுத்தலாம்.',
    hi: 'यह ब्राउज़र आवाज़ नहीं सुन सकता। Chrome या Edge इस्तेमाल करें। आप बटन दबाकर भी चला सकते हैं।',
  },
  micBlocked: {
    en: 'Microphone is blocked. Allow the microphone in the browser address bar, then try again.',
    ta: 'மைக்ரோஃபோன் தடுக்கப்பட்டுள்ளது. உலாவியில் அனுமதி தந்து மீண்டும் முயற்சிக்கவும்.',
    hi: 'माइक्रोफ़ोन बंद है। ब्राउज़र में अनुमति दें और फिर कोशिश करें।',
  },
  noVoice: {
    en: 'No voice for this language on this device. Please read the text on screen.',
    ta: 'இந்தச் சாதனத்தில் தமிழ் குரல் இல்லை. திரையில் உள்ள எழுத்தைப் படிக்கவும்.',
    hi: 'इस डिवाइस पर हिन्दी आवाज़ नहीं है। कृपया स्क्रीन पर लिखा पढ़ें।',
  },
  comingSoon: { en: 'Coming soon', ta: 'விரைவில்', hi: 'जल्द आ रहा है' },
  beforeIntro: {
    en: 'Note down what you want to tell the doctor.',
    ta: 'மருத்துவரிடம் சொல்ல வேண்டியதைக் குறித்துக் கொள்ளுங்கள்.',
    hi: 'डॉक्टर को जो बताना है, वह लिख लें।',
  },
  duringIntro: {
    en: 'Record what the doctor says, with permission.',
    ta: 'அனுமதியுடன், மருத்துவர் சொல்வதைப் பதிவு செய்யுங்கள்.',
    hi: 'अनुमति के साथ, डॉक्टर की बात रिकॉर्ड करें।',
  },
  afterIntro: {
    en: 'Hear your recap and ask questions about it.',
    ta: 'உங்கள் சுருக்கத்தைக் கேட்டு, கேள்விகள் கேளுங்கள்.',
    hi: 'अपना सारांश सुनें और उसके बारे में पूछें।',
  },

  // ---- Voice robustness (M2) ----
  stillThere: { en: 'Are you still there?', ta: 'நீங்கள் இன்னும் இருக்கிறீர்களா?', hi: 'क्या आप अभी भी वहाँ हैं?' },
  stoppedListening: {
    en: 'I stopped listening. Tap the mic when you are ready.',
    ta: 'கேட்பதை நிறுத்தினேன். தயாரானதும் மைக்கைத் தட்டவும்.',
    hi: 'मैंने सुनना बंद कर दिया। तैयार हों तो माइक दबाएँ।',
  },
  noisy: {
    en: 'It is noisy. Please move closer and try again.',
    ta: 'சத்தமாக இருக்கிறது. அருகில் வந்து மீண்டும் முயற்சிக்கவும்.',
    hi: 'बहुत शोर है। कृपया पास आकर फिर से कोशिश करें।',
  },
  tryAgain: { en: 'Try again', ta: 'மீண்டும் முயற்சி', hi: 'फिर से कोशिश करें' },
  didYouSay: { en: 'Did you say “{x}”?', ta: 'நீங்கள் “{x}” என்று சொன்னீர்களா?', hi: 'क्या आपने “{x}” कहा?' },
  sayAgain: { en: 'Please say it again.', ta: 'தயவுசெய்து மீண்டும் சொல்லுங்கள்.', hi: 'कृपया फिर से बोलें।' },
  yes: { en: 'Yes', ta: 'ஆம்', hi: 'हाँ' },
  no: { en: 'No', ta: 'இல்லை', hi: 'नहीं' },
  opening: { en: 'Opening {x}.', ta: '{x} திறக்கிறேன்.', hi: '{x} खोल रही हूँ।' },

  // ---- Fixed, non-AI safety line. Always the last sentence of every recap. ----
  safetyClose: {
    en: 'If you feel worse or notice a warning sign, go to the clinic or call 112.',
    ta: 'உடல்நிலை மோசமானாலோ, எச்சரிக்கை அறிகுறி தெரிந்தாலோ, மருத்துவமனைக்குச் செல்லுங்கள் அல்லது 112 அழைக்கவும்.',
    hi: 'अगर तबीयत बिगड़े या कोई चेतावनी का लक्षण दिखे, तो क्लिनिक जाएँ या 112 पर कॉल करें।',
  },
};

// t('key', 'ta', { x: 'Metformin' }) -> string with {x} replaced. Falls back to English.
export function t(key, lang = 'en', vars = {}) {
  const entry = S[key];
  if (!entry) return key;
  const str = entry[lang] ?? entry.en;
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

export function speechCode(lang) {
  return LANGS[lang]?.speech || 'en-IN';
}

// Splits speech into lowercase tokens; works for Latin, Tamil and Devanagari text.
export function tokens(text) {
  return (text || '').toLowerCase().split(/[\s,.!?।"'“”]+/).filter(Boolean);
}

const NO_WORDS = ['no', 'nope', 'wrong', 'not', 'illai', 'illa', 'இல்லை', 'இல்ல', 'தவறு', 'nahi', 'nahin', 'nahi.', 'नहीं', 'नही', 'ना', 'गलत', 'galat'];
const YES_WORDS = ['yes', 'yeah', 'yep', 'correct', 'right', 'ok', 'okay', 'aama', 'aamam', 'sari', 'ஆம்', 'ஆமாம்', 'ஆமா', 'சரி', 'haan', 'han', 'ha', 'sahi', 'theek', 'हाँ', 'हां', 'हा', 'जी', 'सही', 'ठीक'];

// 'yes' | 'no' | null. "No" wins so "not correct" is a no.
export function yesNo(text) {
  const tk = tokens(text);
  if (tk.some((w) => NO_WORDS.includes(w))) return 'no';
  if (tk.some((w) => YES_WORDS.includes(w))) return 'yes';
  return null;
}

// Returns 'en' | 'ta' | 'hi' if the text names a language, else null.
export function detectLanguageName(text) {
  const s = (text || '').toLowerCase().trim();
  if (!s || s.split(/\s+/).length > 4) return null;
  for (const [code, words] of Object.entries(LANG_ALIASES)) {
    if (words.some((w) => s.includes(w))) return code;
  }
  return null;
}
