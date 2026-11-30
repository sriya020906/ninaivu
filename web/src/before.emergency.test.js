import test from 'node:test';
import assert from 'node:assert/strict';
import { monitorEmergencyInput } from './emergency.js';

test('Before Visit detects critical typed and spoken symptom input', () => {
  const detected = [];
  const onDetected = (sign) => detected.push(sign);

  assert.equal(monitorEmergencyInput('Severe chest pain', onDetected), true);
  assert.equal(monitorEmergencyInput('I cannot breathe', onDetected), true);
  assert.deepEqual(detected, ['chestPain', 'breathless']);
});

test('Before Visit leaves mild symptoms and ordinary food questions in the normal flow', () => {
  const detected = [];
  const onDetected = (sign) => detected.push(sign);

  assert.equal(monitorEmergencyInput('I have a mild headache', onDetected), false);
  assert.equal(monitorEmergencyInput('What food should I eat?', onDetected), false);
  assert.deepEqual(detected, []);
});
