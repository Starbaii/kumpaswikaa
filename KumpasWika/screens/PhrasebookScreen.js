import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Modal,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import * as Speech from 'expo-speech';
import { colors, fonts, radii } from '../theme';
import { LETTERS } from '../data/letters';
import { PHRASES, CATEGORIES } from '../data/phrases';
import { KEYS, loadJSON, saveJSON } from '../lib/storage';

const COLUMNS = 3;

const CATEGORY_COLORS = {
  Emergency: colors.deepRed,
  Travel: '#2F6FB5',
  Food: colors.gold,
  Shopping: '#2F7D5B',
};


const PADDED_LETTERS = (() => {
  const items = [...LETTERS];
  while (items.length % COLUMNS !== 0) {
    items.push({ letter: `spacer-${items.length}`, spacer: true });
  }
  return items;
})();

export default function PhrasebookScreen({ navigation, route }) {
  const language = route?.params?.language ?? 'english';
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = (screenWidth - 32) / COLUMNS - 10; 
  const [tab, setTab] = useState('letters'); 
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Emergency');
  const [speakingId, setSpeakingId] = useState(null);

  const [customPhrases, setCustomPhrases] = useState(() => loadJSON(KEYS.customPhrases, []));
  const [modalVisible, setModalVisible] = useState(false);
  const [formTagalog, setFormTagalog] = useState('');
  const [formEnglish, setFormEnglish] = useState('');
  const [formCategory, setFormCategory] = useState('Travel');
  const [formError, setFormError] = useState('');

  useEffect(() => () => Speech.stop(), []);

  const phrases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...PHRASES, ...customPhrases].filter(
      (p) =>
        p.category === activeCategory &&
        (q.length === 0 ||
          p.tagalog.toLowerCase().includes(q) ||
          p.english.toLowerCase().includes(q))
    );
  }, [query, activeCategory, customPhrases]);


  const getTexts = (item) => {
    const pref = language === 'tagalog' ? 'tagalog' : 'english';
    const other = pref === 'tagalog' ? 'english' : 'tagalog';
    const mainLang = item[pref] ? pref : other;
    const subLang = mainLang === 'tagalog' ? 'english' : 'tagalog';
    return { main: item[mainLang], sub: item[subLang], mainLang };
  };

  const openAddModal = () => {
    setFormTagalog('');
    setFormEnglish('');
    setFormCategory(activeCategory);
    setFormError('');
    setModalVisible(true);
  };

  const savePhrase = () => {
    const tl = formTagalog.trim();
    const en = formEnglish.trim();
    if (!tl && !en) {
      setFormError('Type the phrase in English, Tagalog, or both.');
      return;
    }
    const item = {
      id: `custom-${Date.now()}`,
      category: formCategory,
      isEmergency: formCategory === 'Emergency',
      tagalog: tl,
      english: en,
      custom: true,
    };
    const next = [item, ...customPhrases];
    if (!saveJSON(KEYS.customPhrases, next)) {
      Alert.alert('Could not save', 'Your phrase could not be saved on this phone.');
      return;
    }
    setCustomPhrases(next);
    setQuery('');
    setActiveCategory(formCategory);
    setModalVisible(false);
  };

  const confirmDelete = (item) => {
    Alert.alert('Delete phrase?', getTexts(item).main, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (speakingId === item.id) {
            Speech.stop();
            setSpeakingId(null);
          }
          const next = customPhrases.filter((p) => p.id !== item.id);
          setCustomPhrases(next);
          saveJSON(KEYS.customPhrases, next);
        },
      },
    ]);
  };

  const speak = (item) => {
    if (speakingId === item.id) {
      Speech.stop();
      setSpeakingId(null);
      return;
    }
    Speech.stop();
    const { main, mainLang } = getTexts(item);
    setSpeakingId(item.id);
    const clear = () => setSpeakingId((cur) => (cur === item.id ? null : cur));
    Speech.speak(main, {
      language: mainLang === 'tagalog' ? 'fil-PH' : 'en-US',
      rate: 0.9,
      onDone: clear,
      onStopped: clear,
      onError: clear,
    });
  };

  const renderLetter = ({ item }) => {
  if (item.spacer) return <View style={{ width: cardWidth, margin: 5 }} />;
  return (
    <View style={[styles.letterCard, { width: cardWidth }]}>
      <Image
        source={item.image}
        style={{ width: cardWidth - 20, height: cardWidth - 20 }}
        resizeMode="contain"
      />
      <Text style={styles.letterLabel}>{item.letter}</Text>
    </View>
    );
  };

  const renderPhrase = ({ item }) => {
    const isSpeaking = speakingId === item.id;
    const { main, sub } = getTexts(item);
    return (
      <View style={[styles.phraseCard, item.isEmergency && styles.phraseCardEmergency]}>
        <View style={styles.phraseTextWrap}>
          <Text style={styles.phraseMain}>{main}</Text>
          {sub ? <Text style={styles.phraseSub}>{sub}</Text> : null}
        </View>
        <View style={styles.phraseActions}>
          <TouchableOpacity
            style={[styles.speakButton, isSpeaking && styles.speakButtonActive]}
            onPress={() => speak(item)}
            activeOpacity={0.85}
          >
            <Text style={styles.speakButtonText}>{isSpeaking ? '⏹ Stop' : '🔊 Speak'}</Text>
          </TouchableOpacity>
          {item.custom ? (
            <TouchableOpacity onPress={() => confirmDelete(item)} style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Offline Phrasebook</Text>

      {/* Tab switch */}
      <View style={styles.tabRow}>
        {[
          { key: 'letters', label: 'Letters' },
          { key: 'phrases', label: 'Phrases' },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
            activeOpacity={0.85}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'letters' ? (
        <FlatList
          key="letters" 
          data={PADDED_LETTERS}
          keyExtractor={(item) => item.letter}
          numColumns={COLUMNS}
          renderItem={renderLetter}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search Phrases"
              placeholderTextColor={colors.textMuted}
              value={query}
              onChangeText={setQuery}
            />
          </View>

          <View style={styles.categoryRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryPill,
                  { backgroundColor: CATEGORY_COLORS[cat] },
                  activeCategory === cat && styles.categoryPillActive,
                ]}
                onPress={() => setActiveCategory(cat)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    cat === 'Food' && { color: colors.textDark },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={openAddModal}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Add a phrase"
          >
            <Text style={styles.addButtonText}>＋ Add phrase</Text>
          </TouchableOpacity>

          <FlatList
            key="phrases"
            data={phrases}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderPhrase}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<Text style={styles.emptyText}>No phrases found.</Text>}
          />
        </>
      )}

      {/* Add-phrase form */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalSheet}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Add a phrase</Text>

              <Text style={styles.fieldLabel}>English</Text>
              <TextInput
                style={styles.fieldInput}
                value={formEnglish}
                onChangeText={(t) => {
                  setFormEnglish(t);
                  setFormError('');
                }}
                placeholder="e.g. Where is the restroom?"
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={120}
              />

              <Text style={styles.fieldLabel}>Tagalog</Text>
              <TextInput
                style={styles.fieldInput}
                value={formTagalog}
                onChangeText={(t) => {
                  setFormTagalog(t);
                  setFormError('');
                }}
                placeholder="e.g. Nasaan po ang banyo?"
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={120}
              />

              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.categoryRow}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryPill,
                      { backgroundColor: CATEGORY_COLORS[cat] },
                      formCategory === cat && styles.categoryPillSelected,
                    ]}
                    onPress={() => setFormCategory(cat)}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.categoryPillText,
                        cat === 'Food' && { color: colors.textDark },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {formError ? <Text style={styles.formError}>{formError}</Text> : null}

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalCancel]}
                  onPress={() => setModalVisible(false)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.modalButtonText, { color: colors.textDark }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalSave]}
                  onPress={savePhrase}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modalButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingTop: 52,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    marginBottom: 4,
  },
  backText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.gold,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 20,
    color: colors.white,
    marginBottom: 14,
  },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radii.pill,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.gold,
  },
  tabText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.white,
  },
  tabTextActive: {
    color: colors.textDark,
  },

  list: {
    paddingBottom: 24,
  },

  // Letters grid
  letterCard: {
  margin: 5,
  backgroundColor: colors.cardCream,
  borderRadius: radii.card,
  padding: 10,
  alignItems: 'center',
  overflow: 'hidden',
  },
  letterSpacer: {
    flex: 1,
    margin: 5,
  },
  letterImage: {
    width: '100%',
    aspectRatio: 1,
    marginBottom: 6,
  },
  letterLabel: {
    fontFamily: fonts.heading,
    fontSize: 22,
    color: colors.deepRed,
  },

  // Phrases
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 14,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textDark,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    opacity: 0.75,
  },
  categoryPillActive: {
    opacity: 1,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  categoryPillText: {
    fontFamily: fonts.heading,
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.white,
  },
  phraseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardCream,
    borderRadius: radii.card,
    padding: 14,
    marginBottom: 12,
  },
  phraseCardEmergency: {
    borderLeftWidth: 5,
    borderLeftColor: colors.deepRed,
  },
  phraseTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  phraseMain: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.textDark,
  },
  phraseSub: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 3,
  },
  phraseActions: {
    alignItems: 'center',
  },
  deleteButton: {
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  deleteButtonText: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.deepRed,
    textDecorationLine: 'underline',
  },
  addButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.gold,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    marginBottom: 14,
  },
  addButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.textDark,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '90%',
    backgroundColor: colors.cream,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  modalTitle: {
    fontFamily: fonts.heading,
    fontSize: 20,
    color: colors.navy,
    marginBottom: 14,
  },
  fieldLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 6,
  },
  fieldInput: {
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textDark,
    marginBottom: 14,
    minHeight: 46,
    textAlignVertical: 'top',
  },
  categoryPillSelected: {
    opacity: 1,
    borderWidth: 2,
    borderColor: colors.navy,
  },
  formError: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.deepRed,
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  modalCancel: {
    backgroundColor: 'rgba(27,42,61,0.1)',
  },
  modalSave: {
    backgroundColor: colors.navy,
  },
  modalButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.white,
  },
  speakButton: {
    backgroundColor: colors.navy,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
  },
  speakButtonActive: {
    backgroundColor: colors.deepRed,
  },
  speakButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.white,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.white,
    opacity: 0.7,
    textAlign: 'center',
    marginTop: 40,
  },
});
