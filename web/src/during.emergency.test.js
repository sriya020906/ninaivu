import test from 'node:test';
import assert from 'node:assert/strict';
import { monitorEmergencyInput } from './emergency.js';

test('During Visit detects critical typed and spoken symptoms', () => {
  const detected = [];
  const onDetected = (sign) => detected.push(sign);

  assert.equal(monitorEmergencyInput('Sudden weakness on one side', onDetected), true);
  assert.equal(monitorEmergencyInput('Severe bleeding', onDetected), true);
  assert.deepEqual(detected, ['strokeSigns', 'bleeding']);
});

test('During Visit leaves ordinary consultation questions in the normal flow', () => {
  const detected = [];
  const onDetected = (sign) => detected.push(sign);

  assert.equal(monitorEmergencyInput('Can I take my medicine after food?', onDetected), false);
  assert.equal(monitorEmergencyInput('I do not have chest pain', onDetected), false);
  assert.deepEqual(detected, []);
});
