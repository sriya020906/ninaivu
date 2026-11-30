// Recognition vocabulary (what people SAY) for the offline extractor and the grounding check.
// Display labels for these values live in i18n.js.

// Common Indian prescription names. Key = canonical English name; values = spoken/transcribed forms.
export const MEDICINES = {
  Metformin: ['metformin', 'glycomet', 'மெட்ஃபார்மின்', 'மெட்பார்மின்', 'மெட்ஃபோர்மின்', 'मेटफॉर्मिन', 'मेटफार्मिन'],
  Glimepiride: ['glimepiride', 'amaryl', 'கிளிமிபிரைடு', 'ग्लिमेपिराइड'],
  Gliclazide: ['gliclazide', 'கிளிகிளாசைடு', 'ग्लिक्लाज़ाइड'],
  Sitagliptin: ['sitagliptin', 'januvia', 'சிட்டாகிளிப்டின்', 'सिटाग्लिप्टिन'],
  Insulin: ['insulin', 'இன்சுலின்', 'इंसुलिन'],
  Amlodipine: ['amlodipine', 'amlong', 'அம்லோடிபின்', 'அம்லோடிபைன்', 'एम्लोडिपिन', 'अम्लोडिपिन'],
  Telmisartan: ['telmisartan', 'telma', 'டெல்மிசார்டன்', 'टेल्मिसर्टन'],
  Losartan: ['losartan', 'லோசார்டன்', 'लोसार्टन'],
  Atenolol: ['atenolol', 'அட்டெனோலால்', 'एटेनोलोल'],
  Metoprolol: ['metoprolol', 'மெட்டோப்ரோலால்', 'मेटोप्रोलोल'],
  Atorvastatin: ['atorvastatin', 'atorva', 'அட்டோர்வாஸ்டாடின்', 'अटोरवास्टेटिन'],
  Rosuvastatin: ['rosuvastatin', 'ரோசுவாஸ்டாடின்', 'रोसुवास्टेटिन'],
  Aspirin: ['aspirin', 'ecosprin', 'ஆஸ்பிரின்', 'एस्पिरिन'],
  Clopidogrel: ['clopidogrel', 'க்ளோபிடோக்ரல்', 'क्लोपिडोग्रेल'],
  Paracetamol: ['paracetamol', 'crocin', 'calpol', 'பாராசிட்டமால்', 'பாரசிட்டமால்', 'பாராசெட்டமால்', 'அரைசிட்டமல்', 'பாராசிட்டமல்','पैरासिटामोल', 'पेरासिटामोल'],
  Dolo: ['dolo', 'டோலோ', 'डोलो'],
  Pantoprazole: ['pantoprazole', 'pan 40', 'pantop', 'பான்டோபிரசோல்', 'पैंटोप्राज़ोल', 'पैंटोप्राजोल'],
  Omeprazole: ['omeprazole', 'omez', 'ஒமெப்ரசோல்', 'ओमेप्राज़ोल'],
  Ranitidine: ['ranitidine', 'rantac', 'ரானிடிடின்', 'रैनिटिडीन'],
  Domperidone: ['domperidone', 'டோம்பெரிடோன்', 'डोम्पेरिडोन'],
  Ondansetron: ['ondansetron', 'ஒண்டான்செட்ரான்', 'ओंडांसेट्रॉन'],
  Amoxicillin: ['amoxicillin', 'mox', 'அமாக்ஸிசிலின்', 'அமோக்ஸிசிலின்', 'एमोक्सिसिलिन'],
  Azithromycin: ['azithromycin', 'azithral', 'அசித்ரோமைசின்', 'एज़िथ्रोमाइसिन'],
  Cefixime: ['cefixime', 'செஃபிக்சைம்', 'सेफिक्साइम'],
  Ciprofloxacin: ['ciprofloxacin', 'சிப்ரோஃப்ளாக்சசின்', 'सिप्रोफ्लोक्सासिन'],
  Cetirizine: ['cetirizine', 'cetzine', 'செட்டிரிசின்', 'सेटीरिज़ीन'],
  Montelukast: ['montelukast', 'மாண்டெலுகாஸ்ட்', 'मोंटेलुकास्ट'],
  Salbutamol: ['salbutamol', 'asthalin', 'சல்பியூட்டமால்', 'साल्बुटामोल'],
  Levothyroxine: ['levothyroxine', 'thyronorm', 'eltroxin', 'thyroxine', 'லெவோதைராக்சின்', 'தைராக்சின்', 'लेवोथायरोक्सिन', 'थायरोक्सिन'],
  Ibuprofen: ['ibuprofen', 'brufen', 'இபுப்ரோஃபன்', 'इबुप्रोफेन'],
  Diclofenac: ['diclofenac', 'டைக்ளோஃபெனாக்', 'डाइक्लोफेनाक'],
  Furosemide: ['furosemide', 'lasix', 'ஃபியூரோசெமைடு', 'फ्यूरोसेमाइड'],
  Vitamin_D: ['vitamin d', 'vitamin d3', 'வைட்டமின் டி', 'विटामिन डी'],
  Vitamin_B12: ['vitamin b12', 'b12', 'வைட்டமின் பி12', 'विटामिन बी12'],
  Calcium: ['calcium', 'shelcal', 'கால்சியம்', 'कैल्शियम'],
  Iron: ['iron tablet', 'ferrous', 'அயர்ன்', 'आयरन'],
  Folic_Acid: ['folic acid', 'ஃபோலிக் ஆசிட்', 'फोलिक एसिड'],
};

export const displayMedName = (key) => key.replace(/_/g, ' ');

export const TIMES = {
  morning: ['morning', 'breakfast', 'kaalai', 'kalai', 'subah', 'காலை', 'காலையில்', 'सुबह', 'नाश्ते', 'नाश्ता', 'மார்னிங்', 'பிரேக்ஃபாஸ்ட்', 'ப்ரேக்ஃபாஸ்ட்', 'பிரேக்பாஸ்ட்', 'मॉर्निंग', 'मार्निंग', 'ब्रेकफास्ट', 'ब्रेकफ़ास्ट'],
  afternoon: ['afternoon', 'lunch', 'noon', 'madhiyam', 'mathiyam', 'dopahar', 'மதியம்', 'மத்தியானம்', 'दोपहर', 'ஆஃப்டர்நூன்', 'ஆப்டர்நூன்', 'லஞ்ச்', 'आफ्टरनून', 'लंच'],
  night: ['night', 'dinner', 'bedtime', 'bed time', 'iravu', 'raat', 'இரவு', 'ராத்திரி', 'रात', 'सोते समय', 'நைட்', 'டின்னர்', 'பெட்டைம்', 'नाइट', 'डिनर'],
};

export const FOOD = {
  before: ['before food', 'before meal', 'before breakfast', 'before lunch', 'before dinner', 'empty stomach',
    'saapadukku munnadi', 'sapadukku munnadi', 'saapadukku mun', 'khane se pehle', 'khana khane se pehle',
    'சாப்பாட்டுக்கு முன்', 'சாப்பிடுவதற்கு முன்', 'உணவுக்கு முன்', 'வெறும் வயிற்றில்',
    'खाने से पहले', 'खाना खाने से पहले', 'भोजन से पहले', 'खाली पेट', 'नाश्ते से पहले', 'பிஃபோர் ஃபுட்', 'பிபோர் ஃபுட்', 'பிஃபோர் புட்', 'பிபோர் புட்', 'பிஃபோர் மீல்', 'எம்ப்டி ஸ்டமக்', 'எம்டி ஸ்டமக்', 'ஃபுட்டுக்கு முன்', 'बिफोर फूड', 'बिफ़ोर फ़ूड', 'बिफोर फ़ूड', 'एम्प्टी स्टमक'],
  after: ['after food', 'after meal', 'after breakfast', 'after lunch', 'after dinner', 'after eating', 'with food',
    'saapitta pinnadi', 'saapadukku pinnadi', 'sapta apram', 'saapittu', 'khane ke baad', 'khana khane ke baad',
    'சாப்பாட்டுக்குப் பிறகு', 'சாப்பாட்டுக்கு பிறகு', 'சாப்பிட்ட பிறகு', 'சாப்பிட்ட பின்', 'சாப்பிட்டதும்', 'சாப்பிட்டதுக்கு அப்புறம்', 'சாப்பிட்டதுக்கு பிறகு', 'சாப்பிட்டதுக்குப் பிறகு','உணவுக்குப் பின்', 'உணவுக்கு பிறகு',
    'खाने के बाद', 'खाना खाने के बाद', 'भोजन के बाद', 'नाश्ते के बाद', 'ஆஃப்டர் ஃபுட்', 'ஆப்டர் ஃபுட்', 'ஆஃப்டர் புட்', 'ஆப்டர் புட்', 'ஆஃப்டர் மீல்', 'ஆஃப்டர் பிரேக்ஃபாஸ்ட்', 'ஆஃப்டர் டின்னர்', 'ஃபுட்டுக்கு அப்புறம்', 'சாப்பாட்டுக்கு அப்புறம்', 'சாப்பிட்ட அப்புறம்', 'சாப்பிட்டு', 'आफ्टर फूड', 'आफ्टर फ़ूड', 'आफ़्टर फ़ूड', 'खाना खाकर'],
};

export const UNSURE = ['not sure', "don't know", 'dont know', 'do not know', 'no idea', 'theriyala', 'theriyathu',
  'தெரியாது', 'தெரியல', 'தெரியவில்லை', 'पता नहीं', 'मालूम नहीं', 'pata nahi'];

export const MONTHS = [
  ['january', 'jan', 'ஜனவரி', 'जनवरी'],
  ['february', 'feb', 'பிப்ரவரி', 'பெப்ரவரி', 'फरवरी', 'फ़रवरी'],
  ['march', 'mar', 'மார்ச்', 'मार्च'],
  ['april', 'apr', 'ஏப்ரல்', 'अप्रैल'],
  ['may', 'மே', 'मई'],
  ['june', 'jun', 'ஜூன்', 'जून'],
  ['july', 'jul', 'ஜூலை', 'जुलाई'],
  ['august', 'aug', 'ஆகஸ்ட்', 'ஆகஸ்டு', 'अगस्त'],
  ['september', 'sep', 'sept', 'செப்டம்பர்', 'सितंबर', 'सितम्बर'],
  ['october', 'oct', 'அக்டோபர்', 'अक्टूबर'],
  ['november', 'nov', 'நவம்பர்', 'नवंबर', 'नवम्बर'],
  ['december', 'dec', 'டிசம்பர்', 'दिसंबर', 'दिसम्बर'],
];

// Duration units: canonical key -> spoken forms.
export const UNITS = {
  day: ['days', 'day', 'naal', 'naatkal', 'din', 'நாட்கள்', 'நாட்களுக்கு', 'நாள்', 'நாளைக்கு', 'दिन', 'दिनों', 'டேஸ்', 'டேய்ஸ்', 'डेज़', 'डेज'],
  week: ['weeks', 'week', 'vaaram', 'hafte', 'hafta', 'வாரம்', 'வாரங்கள்', 'हफ्ते', 'हफ़्ते', 'हफ्ता', 'सप्ताह', 'வீக்ஸ்', 'வீக்', 'वीक्स', 'वीक'],
  month: ['months', 'month', 'maasam', 'mahine', 'mahina', 'மாதம்', 'மாதங்கள்', 'महीने', 'महीना', 'மந்த்ஸ்', 'மந்த்', 'மன்த்', 'मंथ्स', 'मंथ'],
};

export const TESTS = {
  'blood sugar test': ['sugar test', 'fasting sugar', 'sugar check', 'சுகர் டெஸ்ட்', 'சர்க்கரை பரிசோதனை', 'शुगर टेस्ट', 'शुगर की जांच', 'शुगर जांच', 'ஷுகர் டெஸ்ட்', 'சுகர் செக்', 'ஃபாஸ்டிங் சுகர்', 'फास्टिंग शुगर'],
  HbA1c: ['hba1c', 'a1c', 'hb a1c'],
  'blood test': ['blood test', 'cbc', 'ரத்த பரிசோதனை', 'இரத்தப் பரிசோதனை', 'ப்ளட் டெஸ்ட்', 'खून की जांच', 'ब्लड टेस्ट', 'பிளட் டெஸ்ட்'],
  'urine test': ['urine test', 'சிறுநீர் பரிசோதனை', 'यूरिन टेस्ट', 'पेशाब की जांच'],
  ECG: ['ecg', 'ekg', 'ஈசிஜி', 'ईसीजी', 'இசிஜி'],
  'X-ray': ['x-ray', 'x ray', 'xray', 'எக்ஸ்ரே', 'एक्स-रे', 'एक्सरे', 'எக்ஸ் ரே', 'எக்ஸ்-ரே'],
  'scan': [
    'computed tomography', 'magnetic resonance imaging', 'ultrasound', 'sonogram',
    'mri scan', 'ct scan', 'pet scan', 'mri', 'ct', 'scan',
    'ஸ்கேன்', 'அல்ட்ராசவுண்ட்', 'स्कैन', 'अल्ट्रासाउंड',
  ],
  'thyroid test': ['thyroid test', 'tsh', 'தைராய்டு', 'थायराइड'],
  'cholesterol test': ['cholesterol', 'lipid profile', 'கொலஸ்ட்ரால்', 'कोलेस्ट्रॉल', 'லிப்பிட் ப்ரொஃபைல்', 'லிப்பிட் புரொஃபைல்', 'लिपिड प्रोफाइल'],
  'kidney test': ['kidney test', 'creatinine', 'கிட்னி டெஸ்ட்', 'किडनी टेस्ट', 'கிரியேட்டினின்', 'क्रिएटिनिन'],
  'BP check': ['bp check', 'blood pressure check', 'பிபி செக்', 'बीपी चेक'],
};

// Warning signs the doctor tells the patient to watch for. Key = canonical id (labels in i18n.js).
export const WARNINGS = {
  dizziness: ['dizziness', 'dizzy', 'giddiness', 'giddy', 'thalai suthal', 'chakkar', 'தலைச்சுற்றல்', 'தலை சுற்றல்', 'மயக்கம்', 'चक्कर', 'டிஸினஸ்', 'டிஸ்ஸினஸ்', 'கிடினஸ்', 'डिज़ीनेस'],
  chestPain: ['chest pain', 'nenju vali', 'seene mein dard', 'நெஞ்சு வலி', 'நெஞ்சுவலி', 'सीने में दर्द', 'छाती में दर्द', 'செஸ்ட் பெயின்', 'செஸ்ட் பெய்ன்', 'चेस्ट पेन'],
  breathless: ['breathless', 'shortness of breath', 'breathing difficulty', 'மூச்சுத் திணறல்', 'மூச்சு திணறல்', 'सांस फूलना', 'साँस फूलना', 'सांस लेने में तकलीफ', 'பிரீத்லெஸ்', 'ப்ரீத்லெஸ்', 'ब्रीदलेस'],
  swelling: ['swelling', 'swollen', 'veekam', 'sujan', 'வீக்கம்', 'सूजन', 'ஸ்வெல்லிங்', 'स्वेलिंग'],
  fever: ['fever', 'kaichal', 'bukhar', 'காய்ச்சல்', 'बुखार', 'ஃபீவர்', 'பீவர்', 'फीवर'],
  vomiting: ['vomiting', 'vomit', 'vaanthi', 'ulti', 'வாந்தி', 'उल्टी', 'வாமிட்டிங்', 'வாமிட்', 'वोमिटिंग'],
  bleeding: ['bleeding', 'blood in', 'ரத்தம் வந்தால்', 'ரத்தப்போக்கு', 'खून आना', 'खून आए', 'ப்ளீடிங்', 'பிளீடிங்', 'ब्लीडिंग'],
  fainting: ['fainting', 'faint', 'blackout', 'unconscious', 'மயக்கம் போட்டால்', 'बेहोशी', 'बेहोश'],
  headache: ['severe headache', 'headache', 'thalai vali', 'தலைவலி', 'தலை வலி', 'सिरदर्द', 'सिर दर्द', 'ஹெட்டேக்', 'ஹெட்ஏக்', 'हेडेक'],
  blurredVision: ['blurred vision', 'blurry vision', 'கண் மங்கல்', 'धुंधला दिखना'],
  lowSugar: ['low sugar', 'sweating', 'shivering', 'வியர்வை', 'पसीना', 'ஸ்வெட்டிங்', 'स्वेटिंग'],
  rash: ['rash', 'itching', 'அரிப்பு', 'தடிப்பு', 'खुजली', 'चकत्ते'],
  stomachPain: ['stomach pain', 'abdominal pain', 'vayiru vali', 'வயிற்று வலி', 'வயிறு வலி', 'पेट दर्द', 'पेट में दर्द'],
};

// Words that mark a conditional "if this happens" clause (used for warning signs).
export const CONDITIONAL = ['if ', 'in case', 'watch for', 'watch out', 'come immediately', 'call', 'agar', 'अगर', 'हो तो',
  'ஆனால்', 'இருந்தால்', 'வந்தால்', 'ஏற்பட்டால்', 'தெரிந்தால்', 'ஆனா', 'இஃப் ', 'இப் ', 'இருந்தா', 'इफ '];

export const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30, sixty: 60, ninety: 90,
  hundred: 100, 'two hundred fifty': 250, 'five hundred': 500, 'one thousand': 1000, thousand: 1000,
  ek: 1, teen: 3, paanch: 5, saat: 7, das: 10, pandrah: 15, bees: 20, tees: 30,
  'ஒன்று': 1, 'இரண்டு': 2, 'மூன்று': 3, 'ஐந்து': 5, 'ஏழு': 7, 'பத்து': 10, 'பதினைந்து': 15, 'முப்பது': 30,
  'एक': 1, 'दो': 2, 'तीन': 3, 'पाँच': 5, 'पांच': 5, 'सात': 7, 'दस': 10, 'पंद्रह': 15, 'तीस': 30,
};
