// localStorage persistence. Every access is wrapped: private windows or blocked storage must not crash the app.

const PREFIX = 'ninaivu.';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working in memory only */
  }
}

export const settings = {
  get: () => read('settings', { lang: null, slow: false }),
  set: (patch) => write('settings', { ...settings.get(), ...patch }),
};

export const recaps = {
  all: () => read('recaps', []),
  latest: () => read('recaps', [])[0] || null,
  add: (recap) => write('recaps', [recap, ...read('recaps', [])].slice(0, 50)),
  remove: (id) => write('recaps', read('recaps', []).filter((r) => r.id !== id)),
};

export const consents = {
  all: () => read('consents', []),
  add: (entry) => write('consents', [entry, ...read('consents', [])].slice(0, 100)),
};

export const trustedContact = {
  get: () => read('trustedContact', null),
  set: (c) => write('trustedContact', c),
};

export const checkins = {
  all: () => read('checkins', []),
  add: (c) => write('checkins', [c, ...read('checkins', [])].slice(0, 200)),
};

export function newId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
