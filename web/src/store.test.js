import test from 'node:test';
import assert from 'node:assert/strict';
import { recaps } from './store.js';

test('saved recap retains test schedules after reload from localStorage', () => {
  const previousStorage = globalThis.localStorage;
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
  };

  try {
    const saved = {
      id: 'visit-scan-test',
      data: {
        medicines: [],
        tests: ['scan'],
        testSchedules: [{ test: 'Scan', date: { type: 'date', day: 12, month: 11 } }],
        warningSigns: [],
        nextVisit: { type: 'date', day: 19, month: 11 },
      },
    };

    recaps.add(saved);
    assert.deepEqual(recaps.all()[0], saved);
  } finally {
    if (previousStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previousStorage;
  }
});
