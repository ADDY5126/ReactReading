import React, { useState, useEffect } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { colors } from "../constants/colors";

export default function AddWordModal({ visible, onClose, onSave }) {
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");

  useEffect(() => {
    if (visible) {
      setWord("");
      setMeaning("");
    }
  }, [visible]);

  function handleSave() {
    const trimmedWord = word.trim();
    const trimmedMeaning = meaning.trim();
    if (!trimmedWord || !trimmedMeaning) return;
    onSave(trimmedWord, trimmedMeaning);
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <View style={styles.popupHeader}>
            <Text style={styles.popupTitle}>New Word</Text>
            <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
              <Text style={styles.closeBtnText}>x</Text>
            </Pressable>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Word"
            placeholderTextColor={colors.mutedText}
            value={word}
            onChangeText={setWord}
            autoFocus
            autoCapitalize="words"
          />
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="Meaning / Definition"
            placeholderTextColor={colors.mutedText}
            value={meaning}
            onChangeText={setMeaning}
            multiline
            returnKeyType="done"
          />
          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Word</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(32, 33, 36, 0.35)",
  },
  popup: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    backgroundColor: colors.surface,
    padding: 18,
  },
  popupHeader: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
    marginBottom: 16,
  },
  popupTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  closeBtn: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 80,
    backgroundColor: colors.primarySoft,
  },
  closeBtnText: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 22,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.text,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: colors.background,
  },
  multilineInput: {
    minHeight: 100,
    paddingTop: 11,
    textAlignVertical: "top",
  },
  saveButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
  saveButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "700",
  },
});
