import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { colors } from "../constants/colors";
import { fonts } from "../constants/fonts";


export default function DictionaryScreen({ words, setWords }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [wordInput, setWordInput] = useState("");
  const [meaningInput, setMeaningInput] = useState("");
  const [wordToDelete, setWordToDelete] = useState(null);

  const filteredWords = searchQuery.trim()
    ? words.filter((w) => {
        const q = searchQuery.toLowerCase();
        return (
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q)
        );
      })
    : [...words].sort((a, b) => a.word.localeCompare(b.word));

  // Always sort full list alphabetically
  const displayWords = searchQuery.trim()
    ? filteredWords
    : [...words].sort((a, b) => a.word.localeCompare(b.word));

  function openAddModal() {
    setWordInput("");
    setMeaningInput("");
    setIsAddOpen(true);
  }

  function handleSave() {
    const trimmedWord = wordInput.trim();
    const trimmedMeaning = meaningInput.trim();
    if (!trimmedWord || !trimmedMeaning) return;
    const newEntry = {
      id: Date.now().toString(),
      word: trimmedWord,
      meaning: trimmedMeaning,
    };
    setWords((current) => [...current, newEntry]);
    setIsAddOpen(false);
  }

  function confirmDelete() {
    if (!wordToDelete) return;
    setWords((current) => current.filter((w) => w.id !== wordToDelete.id));
    setWordToDelete(null);
  }

  // Group display words by first letter
  const grouped = displayWords.reduce((acc, entry) => {
    const letter = entry.word[0].toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(entry);
    return acc;
  }, {});
  const letters = Object.keys(grouped).sort();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Dictionary</Text>

      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.mutedText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search words or meanings"
          placeholderTextColor={colors.mutedText}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
            <MaterialCommunityIcons name="close-circle" size={18} color={colors.mutedText} />
          </Pressable>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      >
        {displayWords.length === 0 && searchQuery.trim() ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="text-search" size={56} color={colors.border} />
            <Text style={styles.emptyTitle}>No words found :/</Text>
            <Text style={styles.emptySub}>Try a different word or meaning</Text>
          </View>
        ) : searchQuery.trim() ? (
          // Flat list when searching
          displayWords.map((entry) => (
            <WordCard key={entry.id} entry={entry} onDelete={() => setWordToDelete(entry)} />
          ))
        ) : (
          // Alphabetically grouped list
          letters.map((letter) => (
            <View key={letter}>
              <Text style={styles.letterHeader}>{letter}</Text>
              {grouped[letter].map((entry) => (
                <WordCard key={entry.id} entry={entry} onDelete={() => setWordToDelete(entry)} />
              ))}
            </View>
          ))
        )}
      </ScrollView>

      <Pressable style={styles.addButton} onPress={openAddModal}>
        <Text style={styles.addButtonText}>+</Text>
      </Pressable>

      {/* Add Word Modal */}
      <Modal
        transparent
        visible={isAddOpen}
        animationType="fade"
        onRequestClose={() => setIsAddOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>New Word</Text>
              <Pressable style={styles.closeButton} onPress={() => setIsAddOpen(false)}>
                <Text style={styles.closeButtonText}>x</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Word"
              placeholderTextColor={colors.mutedText}
              value={wordInput}
              onChangeText={setWordInput}
              autoFocus
              autoCapitalize="words"
            />
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Meaning / Definition"
              placeholderTextColor={colors.mutedText}
              value={meaningInput}
              onChangeText={setMeaningInput}
              multiline
              returnKeyType="done"
            />

            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Save Word</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        transparent
        visible={!!wordToDelete}
        animationType="fade"
        onRequestClose={() => setWordToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.confirmIconWrap}>
              <MaterialCommunityIcons name="trash-can-outline" size={36} color={colors.danger} />
            </View>
            <Text style={styles.confirmTitle}>Remove Word?</Text>
            <Text style={styles.confirmBody} numberOfLines={2}>
              {wordToDelete ? `"${wordToDelete.word}"` : ""}
            </Text>
            <View style={styles.confirmActions}>
              <Pressable style={styles.cancelButton} onPress={() => setWordToDelete(null)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.confirmDeleteButton} onPress={confirmDelete}>
                <Text style={styles.confirmDeleteText}>Remove</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function WordCard({ entry, onDelete }) {
  return (
    <View style={styles.wordCard}>
      <View style={styles.wordCardBody}>
        <Text style={styles.wordText}>{entry.word}</Text>
        <Text style={styles.meaningText}>{entry.meaning}</Text>
      </View>
      <Pressable style={styles.deleteButton} onPress={onDelete} hitSlop={8}>
        <MaterialCommunityIcons name="trash-can-outline" size={18} color={colors.mutedText} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
  },
  heading: {
    color: colors.text,
    fontSize: 30,
    fontFamily: fonts.title,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
    marginTop: 15,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 0,
  },

  list: {
    paddingTop: 8,
    paddingBottom: 100,
    gap: 0,
  },

  emptyState: {
    alignItems: "center",
    paddingTop: 64,
    gap: 10,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  emptySub: {
    color: colors.mutedText,
    fontSize: 14,
    textAlign: "center",
  },

  letterHeader: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    paddingTop: 16,
    paddingBottom: 6,
    paddingHorizontal: 4,
  },

  wordCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  wordCardBody: {
    flex: 1,
    gap: 4,
  },
  wordText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  meaningText: {
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 20,
  },
  deleteButton: {
    paddingTop: 2,
  },

  addButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  addButtonText: {
    color: colors.surface,
    fontSize: 40,
    fontWeight: "500",
    lineHeight: 26,
  },

  modalOverlay: {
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
  closeButton: {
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
  closeButtonText: {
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

  confirmIconWrap: {
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  confirmTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  confirmBody: {
    color: colors.mutedText,
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: 24,
  },
  confirmActions: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  cancelButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  confirmDeleteButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    borderRadius: 8,
    backgroundColor: colors.danger,
  },
  confirmDeleteText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
