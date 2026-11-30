// Doctors say medical terms in English; a ta-IN / hi-IN recognizer writes them in Tamil / Devanagari script.
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractRules, fromLLM, ground, UNCLEAR } from './extract.js';
import { canonicalizeMedicines, matchMedicine } from './phonetic.js';
import { detectEmergency } from './emergency.js';

const run = (t) => ground(extractRules(canonicalizeMedicines(t)), canonicalizeMedicines(t));

test('matches Tamil and Hindi spellings of English medicine names', () => {
  const cases = {
    'மெட்ஃபார்மின்': 'metformin', 'மெட்பார்மின்': 'metformin', 'அடோர்வாஸ்டடின்': 'atorvastatin',
    'ஆம்லோடிபைன்': 'amlodipine', 'பான்டோபிரசோல்': 'pantoprazole', 'பாரசிட்டமோல்': 'paracetamol',
    'தைராக்சின்': 'levothyroxine', 'मेटफार्मिन': 'metformin', 'पैंटोप्राजोल': 'pantoprazole', 'एटोरवास्टेटिन': 'atorvastatin',
  };
  for (const [word, name] of Object.entries(cases)) assert.equal(matchMedicine(word)?.name, name, word);
});

test('does not turn ordinary Tamil or Hindi words into medicines', () => {
  for (const w of ['மாத்திரை', 'சாப்பிடணும்', 'காலையில்', 'வாருங்கள்', 'டிசம்பர்', 'மருத்துவர்', 'டாக்டர்', 'खाने', 'सुबह', 'डॉक्टर', 'दवाई']) {
    assert.equal(matchMedicine(w), null, w);
  }
});

test('extracts a code-mixed Tamil prescription (split name, English timing words)', () => {
  const d = run('டாக்டர் சொன்னது மெட் ஃபார்மின் 500 எம்ஜி மார்னிங் அண்ட் நைட் ஆஃப்டர் ஃபுட். அடோர்வாஸ்டடின் 10 எம்ஜி நைட். டிசம்பர் 12 கம் பேக்.');
  const [met, ator] = d.medicines;
  assert.equal(met.name, 'Metformin');
  assert.equal(met.dose, '500 mg');
  assert.deepEqual(met.times, ['morning', 'night']);
  assert.equal(met.food, 'after');
  assert.equal(ator.name, 'Atorvastatin');
  assert.equal(ator.dose, '10 mg');
  assert.deepEqual(ator.times, ['night']);
  assert.equal(ator.food, UNCLEAR); // not said -> will be asked by voice
  assert.deepEqual(d.nextVisit, { type: 'date', day: 12, month: 11 });
});

test('extracts a Hindi prescription written in Devanagari', () => {
  const d = run('मेटफॉर्मिन 500 एमजी सुबह और रात खाने के बाद। पैंटोप्राजोल 40 एमजी सुबह खाली पेट।');
  assert.deepEqual(d.medicines.map((m) => [m.name, m.dose, m.food]), [['Metformin', '500 mg', 'after'], ['Pantoprazole', '40 mg', 'before']]);
});

test('grounding accepts Gemini names that appear in Tamil script in the transcript', () => {
  const transcript = canonicalizeMedicines('மெட்ஃபார்மின் 500 எம்ஜி நைட்');
  const d = ground(fromLLM({ medicines: [{ name: 'Metformin', dose: '500 mg', times: ['night'], food: 'unclear', days: 'unclear' }] }), transcript);
  assert.equal(d.medicines[0].name, 'Metformin');
  assert.equal(d.medicines[0].dose, '500 mg');
});

test('detects emergencies said with English words in Tamil/Hindi script, and accidents', () => {
  assert.equal(detectEmergency('அம்மாவுக்கு செஸ்ட் பெயின் இருக்கு'), 'chestPain');
  assert.equal(detectEmergency('पापा को चेस्ट पेन हो रहा है'), 'chestPain');
  assert.equal(detectEmergency('ரோட்ல ஆக்ஸிடென்ட் ஆயிடுச்சு'), 'accident');
  assert.equal(detectEmergency('There was an accident near the bus stand'), 'accident');
});

test('Tamil-script Paracetamol variants and "சாப்பிட்டதுக்கு அப்புறம்" (after food)', () => {
  for (const w of ['அரைசிட்டமல்', 'பாராசிட்டமால்', 'பாராசெட்டமால்']) {
    const d = run(`${w} 500 எம்ஜி நைட் சாப்பிட்டதுக்கு அப்புறம்`);
    assert.equal(d.medicines[0]?.name, 'Paracetamol', w);
    assert.equal(d.medicines[0].food, 'after', w);
  }
});
