import test from 'node:test';
import assert from 'node:assert/strict';
import { detectEmergency } from './emergency.js';

test('detects urgent English warning signs', () => {
  assert.equal(detectEmergency('I have chest pain right now.'), 'chestPain');
  assert.equal(detectEmergency('What should I do about chest pain?'), 'chestPain');
  assert.equal(detectEmergency("I can't breathe."), 'breathless');
  assert.equal(detectEmergency('I am short of breath.'), 'breathless');
  assert.equal(detectEmergency('My father is unconscious and not waking up.'), 'unconscious');
  assert.equal(detectEmergency("The bleeding won't stop."), 'bleeding');
  assert.equal(detectEmergency('I am bleeding profusely.'), 'bleeding');
  assert.equal(detectEmergency('My face is drooping and my speech is slurred.'), 'strokeSigns');
});

test('detects warning signs in Tamil and Hindi', () => {
  assert.equal(detectEmergency('எனக்கு நெஞ்சு வலி இருக்கிறது'), 'chestPain');
  assert.equal(detectEmergency('மூச்சு விட முடியவில்லை'), 'breathless');
  assert.equal(detectEmergency('அவர் சுயநினைவின்றி இருக்கிறார்'), 'unconscious');
  assert.equal(detectEmergency('बहुत खून बह रहा है'), 'bleeding');
  assert.equal(detectEmergency('मुझे एक तरफ कमजोरी महसूस हो रही है'), 'strokeSigns');
});

test('does not trigger for negated symptoms', () => {
  assert.equal(detectEmergency("I don't have chest pain."), null);
  assert.equal(detectEmergency('मुझे सीने में दर्द नहीं है'), null);
  assert.equal(detectEmergency('மூச்சுத் திணறல் இல்லை'), null);
});

test('does not trigger for hypothetical or educational discussions', () => {
  assert.equal(detectEmergency('If someone has chest pain, what should they do?'), null);
  assert.equal(detectEmergency('What are the warning signs of a stroke, such as face drooping?'), null);
  assert.equal(detectEmergency('Hypothetically, what if I could not breathe?'), null);
});

test('does not trigger for ordinary medical questions or unrelated text', () => {
  assert.equal(detectEmergency('Can I take my tablet after food?'), null);
  assert.equal(detectEmergency('Do you have chest pain?'), null);
  assert.equal(detectEmergency('क्या सीने में दर्द है?'), null);
  assert.equal(detectEmergency('நெஞ்சு வலி இருக்கிறதா?'), null);
  assert.equal(detectEmergency('What causes chest pain?'), null);
  assert.equal(detectEmergency('I need to schedule a scan next month.'), null);
  assert.equal(detectEmergency(''), null);
});
