import test from 'node:test';
import assert from 'node:assert/strict';
import { extractRules, fromLLM, ground, UNCLEAR } from './extract.js';
import { buildRecapText } from './recap.js';

test('extracts scan date separately from the next-visit date', () => {
  const transcript = 'The doctor scheduled my scan for 12 December, and I need to come back on 19 December.';
  const data = ground(extractRules(transcript), transcript);

  assert.deepEqual(data.tests, ['scan']);
  assert.deepEqual(data.testSchedules, [
    { test: 'Scan', date: { type: 'date', day: 12, month: 11 } },
  ]);
  assert.deepEqual(data.nextVisit, { type: 'date', day: 19, month: 11 });

  const recapText = buildRecapText(data, 'en');
  assert.match(recapText, /Scan: 12 December\./);
  assert.match(recapText, /Come back on 19 December\./);
});

test('preserves a specific scan name from a natural scheduling phrase', () => {
  const transcript = 'My MRI was booked for 12 December. Please return on 19 December.';
  const data = ground(extractRules(transcript), transcript);

  assert.deepEqual(data.testSchedules, [
    { test: 'MRI', date: { type: 'date', day: 12, month: 11 } },
  ]);
  assert.deepEqual(data.nextVisit, { type: 'date', day: 19, month: 11 });
});

test('does not invent a test date or use it as the next visit', () => {
  const transcript = 'The doctor mentioned a scan. I need to come back on 19 December.';
  const data = ground(extractRules(transcript), transcript);

  assert.deepEqual(data.tests, ['scan']);
  assert.deepEqual(data.testSchedules, []);
  assert.deepEqual(data.nextVisit, { type: 'date', day: 19, month: 11 });
});

test('does not assign a test date to next visit when no visit cue is present', () => {
  const transcript = 'The doctor scheduled my scan for 12 December.';
  const data = ground(extractRules(transcript), transcript);

  assert.deepEqual(data.testSchedules, [
    { test: 'Scan', date: { type: 'date', day: 12, month: 11 } },
  ]);
  assert.equal(data.nextVisit, UNCLEAR);
});

test('grounding rejects a scan date supplied as next visit by an extractor', () => {
  const transcript = 'The doctor scheduled my scan for 12 December.';
  const ungrounded = {
    medicines: [],
    tests: ['scan'],
    testSchedules: [],
    warningSigns: [],
    nextVisit: { type: 'date', day: 12, month: 11 },
  };

  assert.equal(ground(ungrounded, transcript).nextVisit, UNCLEAR);
});

test('LLM extraction also grounds scan and follow-up dates independently', () => {
  const transcript = 'MRI scheduled for 12 December. Follow-up visit on 19 December.';
  const extracted = fromLLM({
    medicines: [],
    tests: [],
    nextVisit: '19 December',
  });
  const data = ground(extracted, transcript);

  assert.deepEqual(data.tests, ['scan']);
  assert.deepEqual(data.testSchedules, [
    { test: 'MRI', date: { type: 'date', day: 12, month: 11 } },
  ]);
  assert.deepEqual(data.nextVisit, { type: 'date', day: 19, month: 11 });
});
