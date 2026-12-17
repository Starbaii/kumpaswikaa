const cfg = require('./config');
const { phraseList } = require('./labels');
const { TAGALOG, ENGLISH, NEUTRAL } = require('./lexicon');

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isTagalog = (language) => language === 'tagalog';

const coreWord = (token) =>
  token
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/^[^a-zñ']+|[^a-zñ']+$/g, '')
    .replace(/^'+|'+$/g, '');

function isForeignWord(token, language) {
  const w = coreWord(token);
  if (!w || NEUTRAL.has(w)) return false;
  if (isTagalog(language)) return ENGLISH.has(w) && !TAGALOG.has(w);
  return TAGALOG.has(w) && !ENGLISH.has(w);
}

function languageStats(text, language) {
  const tokens = String(text || '').split(/\s+/).filter((t) => coreWord(t));
  let foreign = 0;
  for (const t of tokens) if (isForeignWord(t, language)) foreign += 1;
  return { foreign, total: tokens.length };
}


function enforceLanguage(text, language) {
  const tokens = String(text || '').split(/\s+/).filter(Boolean);
  const kept = [];
  let removed = 0;
  for (const t of tokens) {
    if (isForeignWord(t, language)) removed += 1;
    else kept.push(t);
  }

  if (removed > 0 && kept.every((t) => NEUTRAL.has(coreWord(t)))) return { text: '', removed };
  let out = kept.join(' ').replace(/^[\s,.;:!?-]+/, '').trim();
  if (!/[\p{L}\p{N}]/u.test(out)) out = '';
  return { text: out, removed };
}

function buildVocabulary(language) {
  const out = [];
  const seen = new Set();
  const add = (s) => {
    const t = String(s).trim();
    const k = t.toLowerCase();
    if (t && !seen.has(k)) {
      seen.add(k);
      out.push(t);
    }
  };
  phraseList(language).forEach((p) => add(p.replace(/[?!.,]/g, '')));
  if (isTagalog(language)) {
    (cfg.STT_EXTRA_WORDS_TAGALOG || []).forEach(add);
  } else {
    (cfg.STT_EXTRA_WORDS || []).forEach(add);
    Object.values(cfg.STT_CORRECTIONS || {}).forEach(add);
  }
  return out.slice(0, 100);
}

function preferredEntries(language) {
  const phrases = phraseList(language)
    .map((p) => p.replace(/[?!.,]/g, '').trim())
    .filter((p) => p.split(/\s+/).length >= 2);
  const extra = isTagalog(language) ? cfg.STT_EXTRA_WORDS_TAGALOG : cfg.STT_EXTRA_WORDS;
  return [...(extra || []), ...phrases].map((p) => p.toLowerCase());
}

function fixTranscript(text, language) {
  let out = String(text || '');
  if (!isTagalog(language)) {
    const map = cfg.STT_CORRECTIONS || {};
    out = out.replace(/[A-Za-z']+/g, (word) => {
      const target = map[word.toLowerCase()];
      if (!target) return word;
      if (word.length > 1 && word === word.toUpperCase()) return target.toUpperCase();
      if (word[0] === word[0].toUpperCase()) return target[0].toUpperCase() + target.slice(1);
      return target;
    });
    out = out.replace(/\bi\b(?=$|[\s',.!?])/g, 'I');
  }
  out = out.replace(/\s+/g, ' ').trim();
  if (out) out = out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

function pickTranscript(results, language) {
  if (!results || results.length === 0) return '';
  const entries = preferredEntries(language);
  const regexes = entries.map((e) => new RegExp(`(^|[^\\p{L}])${escapeRegExp(e)}($|[^\\p{L}])`, 'iu'));
  const vocabScore = (t) => regexes.reduce((n, re) => n + (re.test(t || '') ? 1 : 0), 0);

  let best = null;
  results.forEach((r, i) => {
    const t = (r && r.transcript) || '';
    if (!t.trim()) return;
    const { foreign, total } = languageStats(t, language);
    const cand = {
      t,
      foreign,
      ratio: total ? foreign / total : 0,
      vocab: vocabScore(t),
      conf: typeof r.confidence === 'number' && r.confidence > 0 ? r.confidence : 0,
      i,
    };
    if (
      !best ||
      cand.foreign < best.foreign ||
      (cand.foreign === best.foreign && cand.ratio < best.ratio) ||
      (cand.foreign === best.foreign && cand.ratio === best.ratio && cand.vocab > best.vocab) ||
      (cand.foreign === best.foreign &&
        cand.ratio === best.ratio &&
        cand.vocab === best.vocab &&
        cand.conf > best.conf + 0.05)
    ) {
      best = cand;
    }
  });
  return best ? best.t : '';
}

function processResults(results, language) {
  const picked = pickTranscript(results, language);
  const { text, removed } = enforceLanguage(picked, language);
  return { text: fixTranscript(text, language), removed };
}

function pickEnglishLocale(info) {
  const norm = (l) => String(l).replace('_', '-').toLowerCase();
  const have = new Set([...(info?.locales ?? []), ...(info?.installedLocales ?? [])].map(norm));
  for (const l of cfg.STT_ENGLISH_LOCALES || ['en-US']) if (have.has(norm(l))) return l;
  return 'en-US';
}

function pickTagalogLocale(info) {
  const norm = (l) => String(l).replace('_', '-').toLowerCase();
  const have = new Set([...(info?.locales ?? []), ...(info?.installedLocales ?? [])].map(norm));
  for (const l of cfg.STT_TAGALOG_LOCALES || ['fil-PH']) if (have.has(norm(l))) return l;
  return (cfg.STT_TAGALOG_LOCALES || ['fil-PH'])[0];
}

module.exports = {
  buildVocabulary,
  fixTranscript,
  pickTranscript,
  enforceLanguage,
  languageStats,
  processResults,
  pickEnglishLocale,
  pickTagalogLocale,
};
