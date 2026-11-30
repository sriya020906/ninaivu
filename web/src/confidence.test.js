import test from 'node:test';
import assert from 'node:assert/strict';
import { isLowConfidence, needsConfirm } from './useListen.js';

test('per-language confidence: en 0.7, ta/hi 0.4; 0 means no score', () => {
  assert.equal(isLowConfidence('hello', 0.68, 'en'), true);
  assert.equal(isLowConfidence('வணக்கம்', 0.68, 'ta'), false);
  assert.equal(needsConfirm(0.68), true); // kept, shown as "please confirm"
  assert.equal(isLowConfidence('नमस्ते', 0.45, 'hi'), false);
  assert.equal(isLowConfidence('வணக்கம்', 0.35, 'ta'), true);
  assert.equal(isLowConfidence('வணக்கம்', 0, 'ta'), false);
  assert.equal(needsConfirm(0), false);
  assert.equal(isLowConfidence('', 0.9, 'ta'), true);
});
