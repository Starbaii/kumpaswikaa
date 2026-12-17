module.exports = {
  NUM_HANDS: 2,
  SEQUENCE_LENGTH: 20,
  LANDMARKS_PER_HAND: 21,
  VALUES_PER_LANDMARK: 3,
  FEATURES_PER_HAND: 63,
  FEATURES_PER_FRAME: 126,
  FEATURES_PER_VIDEO: 2520,

  FEATURES_PER_FRAME_V2: 130,
  FEATURES_PER_VIDEO_V2: 2600,

  MIRROR_INPUT: true,

  MERGE_DUPLICATE_CLASSES: true,

  STATIC_MIN_CONF: 0.45,
  VIDEO_MIN_CONF: 0.10,

  VIDEO_INSTANT_COMMIT: true,

  VIDEO_MIN_RATIO: 4,

  UNKNOWN_ENABLED: true,
  UNKNOWN_AFTER_MS: 2000,
  UNKNOWN_MAX_CONF: 0.35,

  STT_ENGLISH_LOCALES: ['en-PH', 'en-US'],
  STT_PREFER_ONLINE_ENGLISH: true,
  STT_EXTRA_WORDS: ['mic', 'microphone'],
  STT_CORRECTIONS: { mike: 'mic' },
  STT_SILENCE_COMPLETE_MS: 1800,
  STT_SILENCE_POSSIBLY_COMPLETE_MS: 1500,
  STT_MIN_LENGTH_MS: 1500,


  STT_TAGALOG_LOCALES: ['fil-PH', 'tl-PH'],
  STT_EXTRA_WORDS_TAGALOG: [
    'kumusta', 'kumusta ka', 'salamat', 'salamat po', 'maraming salamat', 'walang anuman',
    'magandang umaga', 'magandang hapon', 'magandang gabi', 'pasensya na', 'sandali lang',
    'po', 'opo', 'oo', 'hindi', 'tulong', 'pakiusap', 'ako ay si', 'ang pangalan ko ay',
    'mahal kita', 'hindi ko alam', 'naiintindihan ko', 'saan', 'bakit', 'paano', 'magkano',
  ],

  STT_PREFER_ONLINE_TAGALOG: true,

  TRY_BOTH_SLOTS_FOR_ONE_HAND: true,

  STABLE_WINDOW: 6,
  STABLE_VOTES: 4,

  NO_HAND_RESET_FRAMES: 8,

  VIDEO_WINDOW_MS: 1500,

  VIDEO_MIN_SPAN_MS: 500,
  VIDEO_MIN_FRAMES: 5,
  VIDEO_MAX_BUFFER: 64,
  VIDEO_STRIDE: 2, 


  MOTION_GATE: 1.0,
  MOTION_WINDOW_MS: 1000,

  FRAME_STRIDE: 1,
  UI_INTERVAL_MS: 150,
};

module.exports.SENTENCE_PAUSE_MS = 3000;
