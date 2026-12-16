import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
} from 'react-native';
import { colors, fonts, radii } from '../theme';
import { KEYS, loadJSON, saveJSON, removeKey } from '../lib/storage';

const DEFAULT_MESSAGE = 'I communicate using\nFilipino Sign Language.';
const DEFAULT_SUB = 'Please speak your reply, I will read it\non my screen.';

function loadSaved() {
  const saved = loadJSON(KEYS.icebreaker, null);
  return {
    message: saved?.message?.trim() ? saved.message : DEFAULT_MESSAGE,
    subMessage: typeof saved?.subMessage === 'string' ? saved.subMessage : DEFAULT_SUB,
  };
}

export default function IcebreakerScreen({ navigation, route }) {
  const language = route?.params?.language ?? 'english';
  const [saved, setSaved] = useState(loadSaved);
  const [editing, setEditing] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');
  const [draftSub, setDraftSub] = useState('');

  const startEditing = () => {
    setDraftMessage(saved.message);
    setDraftSub(saved.subMessage);
    setEditing(true);
  };

  const cancelEditing = () => {
    Keyboard.dismiss();
    setEditing(false);
  };

  const save = () => {
    const next = {
      message: draftMessage.trim() || DEFAULT_MESSAGE,
      subMessage: draftSub.trim(),
    };
    saveJSON(KEYS.icebreaker, next);
    setSaved(next);
    Keyboard.dismiss();
    setEditing(false);
  };

  const resetToDefault = () => {
    setDraftMessage(DEFAULT_MESSAGE);
    setDraftSub(DEFAULT_SUB);
    removeKey(KEYS.icebreaker);
    setSaved({ message: DEFAULT_MESSAGE, subMessage: DEFAULT_SUB });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.topButton}>
          <Text style={styles.topButtonText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={editing ? cancelEditing : startEditing}
          style={styles.topButton}
          accessibilityRole="button"
          accessibilityLabel={editing ? 'Cancel editing' : 'Edit icebreaker message'}
        >
          <Text style={styles.topButtonText}>{editing ? 'Cancel' : '✏️ Edit'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sunWrap}>
          <Text style={styles.sunEmoji}>☀️</Text>
        </View>

        {editing ? (
          <View style={styles.editCard}>
            <Text style={styles.fieldLabel}>Main message</Text>
            <TextInput
              style={[styles.input, styles.inputMain]}
              value={draftMessage}
              onChangeText={setDraftMessage}
              placeholder="What do you want to tell people?"
              placeholderTextColor="rgba(255,255,255,0.5)"
              multiline
              maxLength={160}
            />

            <Text style={styles.fieldLabel}>Smaller note (optional)</Text>
            <TextInput
              style={styles.input}
              value={draftSub}
              onChangeText={setDraftSub}
              placeholder="e.g. Please speak slowly and face me."
              placeholderTextColor="rgba(255,255,255,0.5)"
              multiline
              maxLength={240}
            />

            <TouchableOpacity style={styles.saveButton} onPress={save} activeOpacity={0.85}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={resetToDefault} style={styles.resetButton}>
              <Text style={styles.resetButtonText}>Reset to default wording</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.message}>{saved.message}</Text>
            {saved.subMessage ? (
              <Text style={styles.subMessage}>{saved.subMessage}</Text>
            ) : (
              <View style={{ height: 40 }} />
            )}

            <TouchableOpacity
              style={styles.beginButton}
              onPress={() => navigation.navigate('SignCapture', { language })}
              activeOpacity={0.85}
            >
              <Text style={styles.beginButtonText}>Begin signing</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.deepRed,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 52,
  },
  topButton: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  topButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.white,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  sunWrap: {
    marginBottom: 32,
  },
  sunEmoji: {
    fontSize: 48,
  },
  message: {
    fontFamily: fonts.heading,
    fontSize: 22,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 30,
  },
  subMessage: {
    fontFamily: fonts.body,
    fontSize: 11,
    letterSpacing: 0.5,
    color: colors.white,
    opacity: 0.85,
    textAlign: 'center',
    marginBottom: 56,
    lineHeight: 18,
  },
  beginButton: {
    backgroundColor: colors.navy,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: radii.pill,
  },
  beginButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.white,
  },

  // Edit mode
  editCard: {
    width: '100%',
  },
  fieldLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.white,
    opacity: 0.9,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.white,
    marginBottom: 16,
    minHeight: 48,
    textAlignVertical: 'top',
  },
  inputMain: {
    fontFamily: fonts.heading,
    fontSize: 18,
    minHeight: 80,
  },
  saveButton: {
    backgroundColor: colors.navy,
    paddingVertical: 14,
    borderRadius: radii.pill,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.white,
  },
  resetButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  resetButtonText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.white,
    textDecorationLine: 'underline',
    opacity: 0.85,
  },
});
