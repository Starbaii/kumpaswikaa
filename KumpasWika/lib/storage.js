import Storage from 'expo-sqlite/kv-store';

export const KEYS = {
  icebreaker: 'kumpas.icebreaker.v1',
  customPhrases: 'kumpas.customPhrases.v1',
};

export function loadJSON(key, fallback) {
  try {
    const raw = Storage.getItemSync(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    Storage.setItemSync(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

export function removeKey(key) {
  try {
    Storage.removeItemSync(key);
    return true;
  } catch (e) {
    return false;
  }
}
