
const normalize = (label) => String(label).toLowerCase().replace(/[\s-]+/g, '_');

const PHRASES = {
  i_love_you: ['I love you', 'Mahal kita'],
  "i'm_fine": ["I'm fine", 'Mabuti naman ako'],
  correct: ['Correct', 'Tama'],
  "don't_know": ["I don't know", 'Hindi ko alam'],
  "don't_understand": ["I don't understand", 'Hindi ko maintindihan'],
  "i_don't_know": ["I don't know", 'Hindi ko alam'],
  "i_don't_understand": ["I don't understand", 'Hindi ko maintindihan'],
  i_understand: ['I understand', 'Naiintindihan ko'],
  good_morning: ['Good morning', 'Magandang umaga'],
  good_afternoon: ['Good afternoon', 'Magandang hapon'],
  good_evening: ['Good evening', 'Magandang gabi'],
  good_night: ['Good night', 'Magandang gabi'],
  hello: ['Hello', 'Kumusta'],
  how_are_you: ['How are you?', 'Kumusta ka?'],
  how_many: ['How many?', 'Ilan?'],
  how_much: ['How much?', 'Magkano?'],
  know: ['Know', 'Alam'],
  nice_to_meet_you: ['Nice to meet you', 'Ikinagagalak kitang makilala'],
  no: ['No', 'Hindi'],
  please: ['Please', 'Pakiusap'],
  see_you_tomorrow: ['See you tomorrow', 'Kita tayo bukas'],
  sorry: ['Sorry', 'Pasensya na'],
  thank_you: ['Thank you', 'Salamat po'],
  understand: ['Understand', 'Naiintindihan ko'],
  wait: ['Wait', 'Sandali lang'],
  wrong: ['Wrong', 'Mali'],
  yes: ['Yes', 'Oo'],
  "you're_welcome": ["You're welcome", 'Walang anuman'],
};

function englishText(label) {
  const s = String(label);
  if (s.length === 1) return s.toUpperCase(); 
  const hit = PHRASES[normalize(s)];
  if (hit) return hit[0];
  const t = s.replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function labelText(label, language) {
  const s = String(label);
  if (s.length === 1) return s.toUpperCase();
  if (language === 'tagalog') {
    const hit = PHRASES[normalize(s)];
    if (hit) return hit[1];
  }
  return englishText(s);
}

function phraseList(language) {
  const i = language === 'tagalog' ? 1 : 0;
  return Object.values(PHRASES).map((p) => p[i]);
}

module.exports = { labelText, englishText, phraseList };
