import test from 'node:test';
import assert from 'node:assert/strict';
import { answerAsk, ASK_FALLBACK } from './ask.js';
import { UNCLEAR } from './extract.js';

const recap = (data) => ({ id: 'visit-1', data });

test('answers a question explicitly present in the recap', () => {
  const r = recap({
    medicines: [{ name: 'Metformin', dose: '500 mg', times: ['night'], food: 'after', days: { n: 30, unit: 'day' } }],
    tests: [],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'Night tablet before or after food?', 'en'),
    'The recap says Metformin is taken at night, After food.');
});

test('returns the exact fallback for absent information', () => {
  const r = recap({
    medicines: [{ name: 'Metformin', dose: '500 mg', times: ['night'], food: 'after', days: UNCLEAR }],
    tests: [],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'How long should I take Metformin?', 'en'), ASK_FALLBACK);
});

test('returns the exact fallback for ambiguous medicine questions', () => {
  const r = recap({
    medicines: [
      { name: 'Metformin', dose: '500 mg', times: ['morning'], food: 'after', days: UNCLEAR },
      { name: 'Aspirin', dose: '75 mg', times: ['night'], food: 'after', days: UNCLEAR },
    ],
    tests: [],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'Before or after food?', 'en'), ASK_FALLBACK);
});

test('answers medication timing only when it is explicit', () => {
  const r = recap({
    medicines: [{ name: 'Metformin', dose: UNCLEAR, times: ['morning', 'night'], food: UNCLEAR, days: UNCLEAR }],
    tests: [],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'When should I take Metformin?', 'en'),
    'The recap says to take Metformin in the morning and night.');
});

test('empty questions return the exact fallback', () => {
  assert.equal(answerAsk(recap({ medicines: [], tests: [], warningSigns: [], nextVisit: UNCLEAR }), '   ', 'en'), ASK_FALLBACK);
});

test('multiple questions can be answered independently', () => {
  const r = recap({
    medicines: [{ name: 'Metformin', dose: '500 mg', times: ['night'], food: 'after', days: UNCLEAR }],
    tests: ['blood sugar'],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'What is the Metformin dose?', 'en'),
    'The recap says the dose for Metformin is 500 mg.');
  assert.equal(answerAsk(r, 'Which tests should I get?', 'en'),
    'Get these tests done: blood sugar.');
});

test('answers the next visit date from the recap', () => {
  const r = recap({
    medicines: [],
    tests: [],
    warningSigns: [],
    nextVisit: { type: 'date', day: 12, month: 11 },
  });
  assert.equal(answerAsk(r, 'When should I visit the doctor again?', 'en'), 'Your next visit is on 12 December.');
});

test('answers which test is required from the recap', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'Which test is required?', 'en'), 'Get these tests done: scan.');
});

test('does not answer medicine questions when no medicines are in the recap', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'Did she give any tablets or medicines before the scan?', 'en'), ASK_FALLBACK);
});

test('does not infer scan preparation from a test entry', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    warningSigns: [],
    nextVisit: UNCLEAR,
  });
  assert.equal(answerAsk(r, 'Is there anything that I should do before going to the scan?', 'en'), ASK_FALLBACK);
});

test('answers distinct questions with their corresponding recap facts', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    warningSigns: [],
    nextVisit: { type: 'date', day: 12, month: 11 },
  });
  const testAnswer = answerAsk(r, 'Which test is required?', 'en');
  const visitAnswer = answerAsk(r, 'When should I visit the doctor again?', 'en');

  assert.equal(testAnswer, 'Get these tests done: scan.');
  assert.equal(visitAnswer, 'Your next visit is on 12 December.');
  assert.notEqual(testAnswer, visitAnswer);
});

test('answers a scan schedule date only when that date is explicit in the saved recap', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    warningSigns: [],
    nextVisit: { type: 'date', day: 1, month: 11 },
  });
  r.transcript = 'The scan is scheduled for 30 November. Follow-up visit on 1 December.';

  assert.equal(answerAsk(r, 'When is my scan scheduled?', 'en'),
    'The recap says Scan is scheduled for 30 November.');
});

test('does not use the follow-up date as a scan schedule date', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    warningSigns: [],
    nextVisit: { type: 'date', day: 1, month: 11 },
  });
  r.transcript = 'Scan scheduled. Follow-up visit on 1 December.';

  assert.equal(answerAsk(r, 'When is my scan scheduled?', 'en'), ASK_FALLBACK);
});

test('Ask reads the separately persisted test schedule date', () => {
  const r = recap({
    medicines: [],
    tests: ['scan'],
    testSchedules: [{ test: 'MRI', date: { type: 'date', day: 12, month: 11 } }],
    warningSigns: [],
    nextVisit: { type: 'date', day: 19, month: 11 },
  });

  assert.equal(answerAsk(r, 'When is my MRI scheduled?', 'en'),
    'The recap says MRI is scheduled for 12 December.');
});
