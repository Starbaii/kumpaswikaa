const { SignRecognizer } = require('./recognizer');

let cached = null;

function loadBundled() {
  let lettersJson = null;
  let phrasesJson = null;
  try {
    lettersJson = require('../assets/models/fsl_letters_model.json');
  } catch (e) {}
  try {
    phrasesJson = require('../assets/models/fsl_phrases_model.json');
  } catch (e) {}
  return { lettersJson, phrasesJson };
}

function getRecognizer() {
  if (cached) return cached;
  try {
    const { lettersJson, phrasesJson } = loadBundled();
    if (!lettersJson || !phrasesJson) {
      const missing = [!lettersJson && 'fsl_letters_model.json', !phrasesJson && 'fsl_phrases_model.json']
        .filter(Boolean)
        .join(' and ');
      cached = { error: `Missing ${missing} in assets/models/` };
    } else {
      cached = { recognizer: new SignRecognizer(lettersJson, phrasesJson) };
    }
  } catch (e) {
    cached = { error: String(e && e.message ? e.message : e) };
  }
  return cached;
}

function isRecognizerReady() {
  return cached !== null;
}

function preloadRecognizer(delayMs = 300) {
  if (cached) return;
  setTimeout(getRecognizer, delayMs);
}

module.exports = { getRecognizer, isRecognizerReady, preloadRecognizer };
