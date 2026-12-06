import { titles, getTitle } from './catalog.js';

const STORAGE_KEY = 'nr';
export const cleanName = (value) => typeof value === 'string'
  ? Array.from(value.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _.-]/gu, '').trim()).slice(0, 24).join('')
  : '';

function cleanIds(value, limit = titles.length) {
  const ids = Array.isArray(value) ? value.filter((id) => Number.isInteger(id) && getTitle(id)) : [];
  return [...new Set(ids)].slice(0, limit);
}

function normalize(value) {
  return {
    u: cleanName(value?.u),
    list: cleanIds(value?.list),
    hist: cleanIds(value?.hist, 20),
    watched: cleanIds(value?.watched),
  };
}

function read() {
  return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
}

let state = normalize(null);
let volatile = false;
try {
  state = read();
} catch {
  // Keep the catalog usable when storage is blocked or an old value is malformed.
}

export const getState = () => state;

export function updateState(change) {
  let saved = true;
  if (!volatile) {
    try {
      state = read();
    } catch {
      // Continue with the last valid value held by this tab.
    }
  }
  state = normalize(change(state));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    volatile = false;
  } catch {
    volatile = true;
    saved = false;
  }
  return saved;
}

export function onExternalChange(callback) {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    if (volatile) return;
    try {
      state = read();
      callback();
    } catch {
      // Discard invalid values from another tab.
    }
  });
}

export async function mergeBackup(file) {
  if (!file || file.size > 32768) throw new Error('Please choose a valid Yuno Watch JSON backup.');
  const data = JSON.parse(await file.text());
  if (!data || !Array.isArray(data.list) || !Array.isArray(data.hist)
      || (data.watched !== undefined && !Array.isArray(data.watched))) {
    throw new Error('The file is not in the Yuno Watch backup format.');
  }
  const incoming = normalize(data);
  return updateState((current) => ({
    u: current.u || incoming.u,
    list: [...current.list, ...incoming.list],
    hist: [...current.hist, ...incoming.hist],
    watched: [...current.watched, ...incoming.watched],
  }));
}
