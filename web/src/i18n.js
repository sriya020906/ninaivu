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
  emergencyTitle: { en: 'Possible emergency', ta: 'அவசரநிலை இருக்கலாம்', hi: 'संभावित आपात स्थिति' },
  emergencyDetected: {
    en: 'Possible emergency warning sign detected: {sign}. If this is happening now, call 112 immediately.',
    ta: 'அவசர எச்சரிக்கை அறிகுறி இருக்கலாம்: {sign}. இது இப்போது நடக்கிறது என்றால், உடனே 112 அழைக்கவும்.',
    hi: 'संभावित आपात संकेत मिला: {sign}। अगर यह अभी हो रहा है, तो तुरंत 112 पर कॉल करें।',
  },
  emergencyCall112: { en: 'Call 112 now', ta: 'இப்போது 112 அழைக்கவும்', hi: 'अभी 112 पर कॉल करें' },
  emergencyCallNote: {
    en: 'Ninaivu cannot diagnose or provide emergency care.',
    ta: 'நினைவு நோயறிதலோ அவசர சிகிச்சையோ வழங்காது.',
    hi: 'निनैवु निदान या आपातकालीन इलाज नहीं कर सकता।',
  },
  emergencyReturn: { en: 'Return to conversation', ta: 'உரையாடலுக்குத் திரும்பு', hi: 'बातचीत पर लौटें' },
  emergencyCapturePaused: {
    en: 'Recording stopped after the warning. Resume only if it is safe to continue.',
    ta: 'எச்சரிக்கைக்குப் பிறகு பதிவு நிறுத்தப்பட்டது. தொடர்வது பாதுகாப்பானால் மட்டும் மீண்டும் தொடங்கவும்.',
    hi: 'चेतावनी के बाद रिकॉर्डिंग रुक गई। सुरक्षित होने पर ही फिर से शुरू करें।',
  },
  emergencySignChestPain: { en: 'chest pain', ta: 'நெஞ்சு வலி', hi: 'सीने में दर्द' },
  emergencySignBreathless: { en: 'difficulty breathing', ta: 'மூச்சுத் திணறல்', hi: 'साँस लेने में कठिनाई' },
  emergencySignUnconscious: { en: 'unconsciousness', ta: 'நினைவிழப்பு', hi: 'बेहोशी' },
  emergencySignBleeding: { en: 'severe bleeding', ta: 'கடுமையான ரத்தப்போக்கு', hi: 'गंभीर रक्तस्राव' },
  emergencySignStroke: { en: 'possible stroke warning signs', ta: 'பக்கவாத எச்சரிக்கை அறிகுறிகள் இருக்கலாம்', hi: 'संभावित स्ट्रोक के चेतावनी संकेत' },
  // ---- Demo mode (captions are for judges; shown in English when not translated) ----
  demoTitle: { en: 'Demo mode', ta: 'டெமோ', hi: 'डेमो' },
  demoHint: {
    en: 'Plays a scripted visit through the real app. No microphone or API key needed.',
    ta: 'மைக் அல்லது API key இல்லாமல், உண்மையான செயலியில் ஒரு மாதிரி வருகையை இயக்கும்.',
    hi: 'बिना माइक या API key के, असली ऐप में एक नमूना मुलाक़ात चलाता है।',
  },
  demoClean: { en: '1. Clean recap (English)', ta: '1. தெளிவான சுருக்கம் (English)', hi: '1. साफ़ सारांश (English)' },
  demoUnclear: { en: '2. Unclear item (Tamil, code-mixed)', ta: '2. தெளிவில்லாத விவரம் (தமிழ்)', hi: '2. अस्पष्ट बात (तमिल)' },
  demoEmergency: { en: '3. Emergency', ta: '3. அவசரநிலை', hi: '3. आपात स्थिति' },
  demoStop: { en: 'Stop demo', ta: 'டெமோ நிறுத்து', hi: 'डेमो रोकें' },
  demoClose: { en: 'Close', ta: 'மூடு', hi: 'बंद करें' },
  demoCapStart: { en: 'Starting…' },
  demoCapConsent: { en: 'Ninaivu asks for consent. Recording starts only after the tap on “Yes, record”.' },
  demoCapDoctor: { en: 'The doctor speaks. Only words are kept, never audio.' },
  demoCapDoctorTa: { en: 'The doctor speaks Tamil mixed with English medicine names, as doctors do.' },
  demoCapConfirm: { en: 'Ninaivu reads back every medicine, dose and date. The patient confirms.' },
  demoCapUnclear: { en: 'The doctor never said before or after food for Amlodipine, so Ninaivu asks instead of guessing.' },
  demoCapRecap: { en: 'Spoken recap in the patient’s language, ending with the fixed safety line. Saved to history.' },
  demoCapAsk: { en: 'Later: the patient asks a question. The answer comes only from the saved recap.' },
  demoCapEmergency: { en: 'Every sentence is checked for danger signs first.' },
  demoCapEmergencyShown: { en: 'Emergency detected: one tap to call 112. Ninaivu never replaces 112.' },
  demoCapDone: { en: 'Demo finished.' },
  demoCapError: { en: 'Demo stopped: a step did not appear in time. Tap Close and try again.' },
  emergencySignAccident: { en: 'an accident or a bad fall', ta: 'விபத்து அல்லது கீழே விழுதல்', hi: 'दुर्घटना या गिरना' },
  emergencySignUnknown: { en: 'a critical warning sign', ta: 'ஒரு முக்கிய எச்சரிக்கை அறிகுறி', hi: 'एक गंभीर चेतावनी संकेत' },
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
    en: 'English voice not installed on this device. Showing text instead.',
    ta: 'இந்தச் சாதனத்தில் தமிழ் குரல் நிறுவப்படவில்லை. எழுத்தாகக் காட்டுகிறேன். (Tamil voice not installed on this device. Showing text instead.)',
    hi: 'इस डिवाइस पर हिन्दी आवाज़ इंस्टॉल नहीं है। लिखकर दिखा रही हूँ। (Hindi voice not installed on this device. Showing text instead.)',
  },
  preparingVoice: { en: 'Preparing voice…', ta: 'குரல் தயாராகிறது…', hi: 'आवाज़ तैयार हो रही है…' },
  noVoiceTip: {
    en: 'Tip: Microsoft Edge and Android Chrome include Tamil and Hindi voices.',
    ta: 'குறிப்பு: Microsoft Edge மற்றும் Android Chrome-இல் தமிழ் குரல் உள்ளது.',
    hi: 'सुझाव: Microsoft Edge और Android Chrome में हिन्दी आवाज़ होती है।',
  },
  comingSoon: { en: 'Coming soon', ta: 'விரைவில்', hi: 'जल्द आ रहा है' },
  beforeIntro: {
    en: 'Note down what you want to tell the doctor.',
    ta: 'மருத்துவரிடம் சொல்ல வேண்டியதைக் குறித்துக் கொள்ளுங்கள்.',
    hi: 'डॉक्टर को जो बताना है, वह लिख लें।',
  },
  beforeSymptomsLabel: {
    en: 'Symptoms or notes for your visit',
    ta: 'சந்திப்புக்கான அறிகுறிகள் அல்லது குறிப்புகள்',
    hi: 'मुलाक़ात के लिए लक्षण या नोट्स',
  },
  beforeSymptomsPlaceholder: {
    en: 'Describe what you want to tell the doctor.',
    ta: 'மருத்துவரிடம் சொல்ல வேண்டியதை எழுதுங்கள்.',
    hi: 'डॉक्टर को जो बताना है, लिखें।',
  },
  beforeSymptomsNote: {
    en: 'You can type or say your symptoms. Critical warning signs are checked on this device.',
    ta: 'அறிகுறிகளை எழுதலாம் அல்லது சொல்லலாம். முக்கிய எச்சரிக்கை அறிகுறிகள் இந்தச் சாதனத்தில் சரிபார்க்கப்படும்.',
    hi: 'आप लक्षण लिख या बोल सकते हैं। गंभीर चेतावनी संकेत इसी डिवाइस पर जाँचे जाते हैं।',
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

  // ---- During visit (M3) ----
  consentQ: {
    en: 'Do you and your doctor allow recording?',
    ta: 'நீங்களும் உங்கள் மருத்துவரும் பதிவு செய்ய அனுமதிக்கிறீர்களா?',
    hi: 'क्या आप और आपके डॉक्टर रिकॉर्डिंग की अनुमति देते हैं?',
  },
  consentNote: {
    en: 'Only words are written down. Audio is never kept. Names and phone numbers are removed.',
    ta: 'வார்த்தைகள் மட்டும் எழுதப்படும். ஒலி சேமிக்கப்படாது. பெயர்கள், தொலைபேசி எண்கள் நீக்கப்படும்.',
    hi: 'सिर्फ़ शब्द लिखे जाते हैं। आवाज़ कभी नहीं रखी जाती। नाम और फ़ोन नंबर हटा दिए जाते हैं।',
  },
  yesRecord: { en: 'Yes, record', ta: 'ஆம், பதிவு செய்', hi: 'हाँ, रिकॉर्ड करें' },
  doctorNo: { en: 'Doctor doesn’t allow recording', ta: 'மருத்துவர் அனுமதிக்கவில்லை', hi: 'डॉक्टर अनुमति नहीं देते' },
  recording: { en: 'Recording', ta: 'பதிவாகிறது', hi: 'रिकॉर्डिंग' },
  listeningMemory: { en: 'Listening to you', ta: 'உங்களைக் கேட்கிறேன்', hi: 'आपको सुन रही हूँ' },
  recPaused: {
    en: 'Recording paused — no speech for 2 minutes.',
    ta: 'பதிவு நிறுத்தப்பட்டது — 2 நிமிடமாக பேச்சு இல்லை.',
    hi: 'रिकॉर्डिंग रुकी — 2 मिनट से कोई आवाज़ नहीं।',
  },
  resume: { en: 'Resume', ta: 'தொடர்', hi: 'फिर शुरू करें' },
  makeRecap: { en: 'Make recap', ta: 'சுருக்கம் செய்', hi: 'सारांश बनाएँ' },
  stopRecording: { en: 'Stop and make recap', ta: 'நிறுத்தி சுருக்கம் செய்', hi: 'रोकें और सारांश बनाएँ' },
  recordingPrompt: {
    en: 'Recording started. I only write down words. Tap stop when the doctor is done.',
    ta: 'பதிவு தொடங்கியது. வார்த்தைகளை மட்டும் எழுதுகிறேன். மருத்துவர் முடித்ததும் நிறுத்து என்பதைத் தட்டவும்.',
    hi: 'रिकॉर्डिंग शुरू। मैं सिर्फ़ शब्द लिखती हूँ। डॉक्टर की बात पूरी होने पर रोकें दबाएँ।',
  },
  memoryPrompt: {
    en: 'Please tell me what the doctor said. Tap stop when you finish.',
    ta: 'மருத்துவர் என்ன சொன்னார் என்று சொல்லுங்கள். முடிந்ததும் நிறுத்து என்பதைத் தட்டவும்.',
    hi: 'डॉक्टर ने क्या कहा, बताइए। पूरा होने पर रोकें दबाएँ।',
  },
  typeInstead: { en: 'Type instead', ta: 'தட்டச்சு செய்', hi: 'टाइप करें' },
  typePlaceholder: {
    en: 'Type what the doctor said…',
    ta: 'மருத்துவர் சொன்னதைத் தட்டச்சு செய்யவும்…',
    hi: 'डॉक्टर ने जो कहा, टाइप करें…',
  },
  useTyped: { en: 'Make recap', ta: 'சுருக்கம் செய்', hi: 'सारांश बनाएँ' },
  doctorSpeaks: { en: 'Doctor speaks', ta: 'மருத்துவர் பேசும் மொழி', hi: 'डॉक्टर की भाषा' },
  pleaseConfirm: { en: 'please confirm', ta: 'உறுதி செய்யவும்', hi: 'कृपया पुष्टि करें' },
  unclearPhrase: { en: 'unclear, not used', ta: 'தெளிவில்லை, பயன்படுத்தவில்லை', hi: 'साफ़ नहीं, इस्तेमाल नहीं' },
  processing: {
    en: 'Reading what the doctor said…',
    ta: 'மருத்துவர் சொன்னதைப் படிக்கிறேன்…',
    hi: 'डॉक्टर की बात पढ़ रही हूँ…',
  },
  engineLLM: { en: 'AI: Gemini', ta: 'AI: Gemini', hi: 'AI: Gemini' },
  engineRules: {
    en: 'Offline rules (AI key not set)',
    ta: 'ஆஃப்லைன் விதிகள் (AI key அமைக்கப்படவில்லை)',
    hi: 'ऑफ़लाइन नियम (AI key सेट नहीं)',
  },
  noMedsFound: {
    en: 'I could not find any medicines or dates. Please try again, or type what the doctor said.',
    ta: 'மருந்துகளோ தேதிகளோ கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும், அல்லது மருத்துவர் சொன்னதைத் தட்டச்சு செய்யவும்.',
    hi: 'कोई दवा या तारीख नहीं मिली। फिर से कोशिश करें, या डॉक्टर की बात टाइप करें।',
  },
  startOver: { en: 'Start again', ta: 'மீண்டும் தொடங்கு', hi: 'फिर से शुरू करें' },
  consentLogged: { en: 'Consent noted at {x}', ta: 'அனுமதி பதிவு: {x}', hi: 'अनुमति दर्ज: {x}' },
  visitId: { en: 'Visit ID', ta: 'வருகை எண்', hi: 'विज़िट ID' },

  // ---- Review / confirmation ----
  checkTitle: { en: 'Let’s check what the doctor said', ta: 'மருத்துவர் சொன்னதைச் சரிபார்ப்போம்', hi: 'आइए डॉक्टर की बात जाँच लें' },
  stepOf: { en: 'Step {i} of {n}', ta: 'படி {i} / {n}', hi: 'चरण {i} / {n}' },
  isRight: { en: 'Is that right?', ta: 'சரியா?', hi: 'क्या यह सही है?' },
  sayYesNo: { en: 'Please say yes or no, or tap a button.', ta: 'ஆம் அல்லது இல்லை என்று சொல்லுங்கள், அல்லது தட்டவும்.', hi: 'हाँ या नहीं बोलें, या बटन दबाएँ।' },
  qFood: {
    en: 'Did the doctor say the {name} tablet is before or after food?',
    ta: '{name} மாத்திரையை சாப்பாட்டுக்கு முன்பா, பின்பா என்று மருத்துவர் சொன்னார்?',
    hi: 'डॉक्टर ने {name} की गोली खाने से पहले लेने को कहा या बाद में?',
  },
  qTimes: {
    en: 'When should you take {name}? Morning, afternoon or night?',
    ta: '{name} எப்போது எடுக்க வேண்டும்? காலை, மதியம், அல்லது இரவு?',
    hi: '{name} कब लेनी है? सुबह, दोपहर या रात?',
  },
  qDose: {
    en: 'What dose of {name} did the doctor say? For example, 500 mg.',
    ta: '{name} எவ்வளவு அளவு என்று மருத்துவர் சொன்னார்? உதாரணம்: 500 mg.',
    hi: 'डॉक्टर ने {name} की कितनी खुराक बताई? जैसे 500 mg.',
  },
  qVisit: {
    en: 'When did the doctor ask you to come back?',
    ta: 'மருத்துவர் எப்போது மீண்டும் வரச் சொன்னார்?',
    hi: 'डॉक्टर ने दोबारा कब आने को कहा?',
  },
  testsAre: { en: 'Tests: {x}.', ta: 'பரிசோதனைகள்: {x}.', hi: 'जाँच: {x}।' },
  beforeFood: { en: 'Before food', ta: 'சாப்பாட்டுக்கு முன்', hi: 'खाने से पहले' },
  afterFood: { en: 'After food', ta: 'சாப்பாட்டுக்குப் பிறகு', hi: 'खाने के बाद' },
  notSure: { en: 'Not sure', ta: 'தெரியாது', hi: 'पता नहीं' },
  done: { en: 'Done', ta: 'முடிந்தது', hi: 'हो गया' },
  youSaidTag: { en: 'you said', ta: 'நீங்கள் சொன்னது', hi: 'आपने बताया' },

  // ---- Recap ----
  recapTitle: { en: 'Your recap', ta: 'உங்கள் சுருக்கம்', hi: 'आपका सारांश' },
  playRecap: { en: 'Play recap', ta: 'சுருக்கத்தைக் கேள்', hi: 'सारांश सुनें' },
  savedRecap: {
    en: 'Saved. You can hear it again in After visit.',
    ta: 'சேமிக்கப்பட்டது. சந்திப்புக்குப் பின் பகுதியில் மீண்டும் கேட்கலாம்.',
    hi: 'सेव हो गया। “मुलाक़ात के बाद” में फिर से सुन सकते हैं।',
  },
  noRecaps: {
    en: 'No recaps yet. Record a visit in “During visit”.',
    ta: 'இன்னும் சுருக்கம் இல்லை. “சந்திப்பின் போது” பகுதியில் பதிவு செய்யுங்கள்.',
    hi: 'अभी कोई सारांश नहीं। “मुलाक़ात के दौरान” में रिकॉर्ड करें।',
  },
  askTitle: { en: 'Ask about this visit', ta: 'இந்தச் சந்திப்பு பற்றி கேளுங்கள்', hi: 'इस मुलाक़ात के बारे में पूछें' },
  askPlaceholder: { en: 'Type your question', ta: 'உங்கள் கேள்வியை எழுதுங்கள்', hi: 'अपना सवाल लिखें' },
  askSend: { en: 'Send', ta: 'அனுப்பு', hi: 'भेजें' },
  askLoading: { en: 'Checking the saved recap…', ta: 'சேமித்த சுருக்கத்தைச் சரிபார்க்கிறேன்…', hi: 'सेव सारांश देख रहा हूँ…' },
  askEmpty: { en: 'Please type or say a question.', ta: 'கேள்வியை எழுதுங்கள் அல்லது சொல்லுங்கள்.', hi: 'कृपया सवाल लिखें या बोलें।' },
  askFallback: { en: 'I am not sure. Please ask your doctor.', ta: 'I am not sure. Please ask your doctor.', hi: 'I am not sure. Please ask your doctor.' },
  askDoseAnswer: { en: 'The recap says the dose for {name} is {dose}.', ta: 'சுருக்கத்தில் {name} அளவு {dose} என்று கூறப்பட்டுள்ளது.', hi: 'सारांश में {name} की खुराक {dose} है।' },
  askWhenAnswer: { en: 'The recap says to take {name} in the {times}.', ta: 'சுருக்கத்தில் {name} {times} எடுக்க வேண்டும் என்று கூறப்பட்டுள்ளது.', hi: 'सारांश में {name} {times} लेने को कहा गया है।' },
  askFoodAnswer: { en: 'The recap says {name} is taken {food}.', ta: 'சுருக்கத்தில் {name} {food} எடுக்க வேண்டும் என்று கூறப்பட்டுள்ளது.', hi: 'सारांश में {name} {food} लेना बताया गया है।' },
  askScheduleAnswer: { en: 'The recap says {name} is taken {times}, {food}.', ta: 'சுருக்கத்தில் {name} {times}, {food} எடுக்க வேண்டும் என்று கூறப்பட்டுள்ளது.', hi: 'सारांश में {name} {times}, {food} लेना बताया गया है।' },
  askDaysAnswer: { en: 'The recap says {name} is for {days}.', ta: 'சுருக்கத்தில் {name} {days} என்று கூறப்பட்டுள்ளது.', hi: 'सारांश में {name} {days} बताया गया है।' },
  askScanDate: { en: 'The recap says {test} is scheduled for {date}.', ta: 'சுருக்கத்தில் {test} {date} அன்று திட்டமிடப்பட்டுள்ளதாகக் கூறப்பட்டுள்ளது.', hi: 'सारांश में {test} {date} के लिए तय है।' },
  askNextVisitDate: { en: 'Your next visit is on {date}.', ta: 'உங்கள் அடுத்த வருகை {date} அன்று.', hi: 'आपकी अगली मुलाक़ात {date} को है।' },
  askNextVisitAfter: { en: 'Your next visit is in {duration}.', ta: 'உங்கள் அடுத்த வருகை {duration} கழித்து.', hi: 'आपकी अगली मुलाक़ात {duration} बाद है।' },
  lblTestSchedule: { en: 'Test schedule', ta: 'பரிசோதனை அட்டவணை', hi: 'जाँच का समय' },
  askDoctor: { en: 'Ask your doctor', ta: 'மருத்துவரிடம் கேளுங்கள்', hi: 'डॉक्टर से पूछें' },
  lblDose: { en: 'Dose', ta: 'அளவு', hi: 'खुराक' },
  lblWhen: { en: 'When', ta: 'எப்போது', hi: 'कब' },
  lblFood: { en: 'Food', ta: 'உணவு', hi: 'खाना' },
  lblDays: { en: 'How long', ta: 'எத்தனை நாள்', hi: 'कितने दिन' },
  lblNextVisit: { en: 'Next visit', ta: 'அடுத்த வருகை', hi: 'अगली मुलाक़ात' },
  lblTests: { en: 'Tests', ta: 'பரிசோதனைகள்', hi: 'जाँच' },
  lblWarnings: { en: 'Warning signs', ta: 'எச்சரிக்கை அறிகுறிகள்', hi: 'चेतावनी के लक्षण' },
  unconfirmed: { en: 'Not confirmed. Check with your doctor.', ta: 'உறுதி செய்யப்படவில்லை. மருத்துவரிடம் சரிபார்க்கவும்.', hi: 'पक्का नहीं। डॉक्टर से जाँच लें।' },

  // Recap sentence pieces (assembled in recap.js)
  rTake: { en: 'Take {name}{dose}{when}{days}.', ta: '{name}{dose}{when}{days} எடுத்துக்கொள்ளுங்கள்.', hi: '{name}{dose}{when}{days} लें।' },
  rDoseUnclear: { en: 'The dose of {name} was not clear. Ask your doctor.', ta: '{name} அளவு தெளிவாக இல்லை. மருத்துவரிடம் கேளுங்கள்.', hi: '{name} की खुराक साफ़ नहीं थी। डॉक्टर से पूछें।' },
  rFoodUnclear: { en: 'Ask your doctor if {name} is before or after food.', ta: '{name} சாப்பாட்டுக்கு முன்பா பின்பா என்று மருத்துவரிடம் கேளுங்கள்.', hi: '{name} खाने से पहले लें या बाद में, डॉक्टर से पूछें।' },
  rTimesUnclear: { en: 'Ask your doctor what time to take {name}.', ta: '{name} எந்த நேரம் எடுக்க வேண்டும் என்று மருத்துவரிடம் கேளுங்கள்.', hi: '{name} किस समय लेनी है, डॉक्टर से पूछें।' },
  rNameUnclear: { en: 'One medicine name was not clear. Ask your doctor or pharmacist.', ta: 'ஒரு மருந்தின் பெயர் தெளிவாக இல்லை. மருத்துவரிடம் கேளுங்கள்.', hi: 'एक दवा का नाम साफ़ नहीं था। डॉक्टर या केमिस्ट से पूछें।' },
  rUnconfirmed: { en: '{name} was not confirmed. Please check it with your doctor.', ta: '{name} உறுதி செய்யப்படவில்லை. மருத்துவரிடம் சரிபார்க்கவும்.', hi: '{name} पक्की नहीं हुई। डॉक्टर से जाँच लें।' },
  rVisitDate: { en: 'Come back on {x}.', ta: '{x} அன்று மீண்டும் வாருங்கள்.', hi: '{x} को फिर से आएँ।' },
  rVisitAfter: { en: 'Come back in {x}.', ta: '{x} கழித்து மீண்டும் வாருங்கள்.', hi: '{x} बाद फिर से आएँ।' },
  rVisitUnclear: { en: 'Ask your doctor when to come back.', ta: 'எப்போது மீண்டும் வர வேண்டும் என்று மருத்துவரிடம் கேளுங்கள்.', hi: 'दोबारा कब आना है, डॉक्टर से पूछें।' },
  rTests: { en: 'Get these tests done: {x}.', ta: 'இந்தப் பரிசோதனைகளைச் செய்யுங்கள்: {x}.', hi: 'ये जाँच करवाएँ: {x}।' },
  rTestSchedule: { en: '{test}: {date}.', ta: '{test}: {date}.', hi: '{test}: {date}।' },
  rWarnings: { en: 'Watch for {x}.', ta: 'இவற்றைக் கவனியுங்கள்: {x}.', hi: 'इन पर ध्यान दें: {x}।' },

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

// ---------- Value labels used in recaps ----------
export const AND = { en: ' and ', ta: ' மற்றும் ', hi: ' और ' };

export const TIME_LABELS = {
  morning: { en: 'morning', ta: 'காலை', hi: 'सुबह' },
  afternoon: { en: 'afternoon', ta: 'மதியம்', hi: 'दोपहर' },
  night: { en: 'night', ta: 'இரவு', hi: 'रात' },
};

// English recap phrasing: "in the morning", "at night"; with food: "after breakfast".
export const EN_TIME_PHRASE = { morning: 'in the morning', afternoon: 'in the afternoon', night: 'at night' };
export const EN_MEAL = { morning: 'breakfast', afternoon: 'lunch', night: 'dinner' };

export const MONTH_LABELS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ta: ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
};

export const UNIT_LABELS = {
  day: { en: ['day', 'days'], ta: ['நாள்', 'நாட்கள்'], hi: ['दिन', 'दिन'] },
  week: { en: ['week', 'weeks'], ta: ['வாரம்', 'வாரங்கள்'], hi: ['हफ़्ता', 'हफ़्ते'] },
  month: { en: ['month', 'months'], ta: ['மாதம்', 'மாதங்கள்'], hi: ['महीना', 'महीने'] },
};

export const WARNING_LABELS = {
  dizziness: { en: 'dizziness', ta: 'தலைச்சுற்றல்', hi: 'चक्कर' },
  chestPain: { en: 'chest pain', ta: 'நெஞ்சு வலி', hi: 'सीने में दर्द' },
  breathless: { en: 'breathlessness', ta: 'மூச்சுத் திணறல்', hi: 'साँस फूलना' },
  swelling: { en: 'swelling', ta: 'வீக்கம்', hi: 'सूजन' },
  fever: { en: 'fever', ta: 'காய்ச்சல்', hi: 'बुखार' },
  vomiting: { en: 'vomiting', ta: 'வாந்தி', hi: 'उल्टी' },
  bleeding: { en: 'bleeding', ta: 'ரத்தப்போக்கு', hi: 'खून आना' },
  fainting: { en: 'fainting', ta: 'மயக்கம்', hi: 'बेहोशी' },
  headache: { en: 'severe headache', ta: 'கடும் தலைவலி', hi: 'तेज़ सिरदर्द' },
  blurredVision: { en: 'blurred vision', ta: 'கண் மங்கல்', hi: 'धुंधला दिखना' },
  lowSugar: { en: 'sweating or shivering', ta: 'வியர்வை அல்லது நடுக்கம்', hi: 'पसीना या कंपकंपी' },
  rash: { en: 'rash or itching', ta: 'தடிப்பு அல்லது அரிப்பு', hi: 'खुजली या चकत्ते' },
  stomachPain: { en: 'stomach pain', ta: 'வயிற்று வலி', hi: 'पेट दर्द' },
};
