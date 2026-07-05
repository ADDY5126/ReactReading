import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../constants/colors";

export default function BookPickerModal({ visible, onClose, books, onSelectBook }) {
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
            <Text style={styles.popupTitle}>Pick a Book</Text>
            <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
              <Text style={styles.closeBtnText}>x</Text>
            </Pressable>
          </View>
          {books.length === 0 ? (
            <View style={styles.emptyPicker}>
              <MaterialCommunityIcons name="bookshelf" size={40} color={colors.border} />
              <Text style={styles.emptyPickerText}>No books in your library.</Text>
            </View>
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled">
              {books.map((book) => (
                <Pressable
                  key={book.id}
                  style={styles.bookOption}
                  onPress={() => onSelectBook(book)}
                >
                  <Text style={styles.bookOptionTitle}>
                    {book.title || "Untitled"}
                  </Text>
                  {book.author ? (
                    <Text style={styles.bookOptionAuthor}>{book.author}</Text>
                  ) : null}
                </Pressable>
              ))}
            </ScrollView>
          )}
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
    maxHeight: "80%",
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
    paddingHorizontal: 42,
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
  emptyPicker: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 10,
  },
  emptyPickerText: {
    color: colors.mutedText,
    fontSize: 14,
    textAlign: "center",
  },
  bookOption: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: 10,
    gap: 4,
  },
  bookOptionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  bookOptionAuthor: {
    color: colors.mutedText,
    fontSize: 13,
  },
});
