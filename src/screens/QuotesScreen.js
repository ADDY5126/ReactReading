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


function groupQuotesByBook(quotes) {
  const map = {};
  const order = [];

  quotes.forEach((q) => {
    if (!map[q.bookId]) {
      map[q.bookId] = {
        bookId: q.bookId,
        bookTitle: q.bookTitle,
        bookAuthor: q.bookAuthor,
        quotes: [],
      };
      order.push(q.bookId);
    }
    map[q.bookId].quotes.push(q);
  });

  return order.map((id) => map[id]);
}

export default function QuotesScreen({ books, quotes, setQuotes }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isQuoteInputOpen, setIsQuoteInputOpen] = useState(false);
  const [quoteText, setQuoteText] = useState("");
  const [quoteToDelete, setQuoteToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const grouped = groupQuotesByBook(quotes);

  const filteredGrouped = searchQuery.trim()
    ? grouped
        .map((group) => {
          const q = searchQuery.toLowerCase();
          const titleMatch =
            group.bookTitle && group.bookTitle.toLowerCase().includes(q);
          const authorMatch =
            group.bookAuthor && group.bookAuthor.toLowerCase().includes(q);
          const matchingQuotes = group.quotes.filter(
            (quote) => quote.text && quote.text.toLowerCase().includes(q)
          );
          if (titleMatch || authorMatch) return group;
          if (matchingQuotes.length > 0) return { ...group, quotes: matchingQuotes };
          return null;
        })
        .filter(Boolean)
    : grouped;

 
  function openPicker() {
    setSelectedBook(null);
    setIsPickerOpen(true);
  }

  function handleBookSelected(book) {
    setSelectedBook(book);
    setIsPickerOpen(false);
    setQuoteText("");
    setIsQuoteInputOpen(true);
  }

  function handleSaveQuote() {
    if (!quoteText.trim() || !selectedBook) return;

    const newQuote = {
      id: Date.now().toString(),
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      bookAuthor: selectedBook.author,
      text: quoteText.trim(),
    };

    setQuotes((current) => [...current, newQuote]);
    setIsQuoteInputOpen(false);
    setSelectedBook(null);
    setQuoteText("");
  }

  function handleDeleteQuote(quote) {
    setQuoteToDelete(quote);
  }

  function confirmDeleteQuote() {
    if (!quoteToDelete) return;
    setQuotes((current) => current.filter((q) => q.id !== quoteToDelete.id));
    setQuoteToDelete(null);
  }

  function handleQuickAddQuote(group) {
    // Reconstruct a minimal book object from the group info
    setSelectedBook({
      id: group.bookId,
      title: group.bookTitle,
      author: group.bookAuthor,
    });
    setQuoteText("");
    setIsQuoteInputOpen(true);
  }


  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Quotes</Text>

      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.mutedText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title, author or quote"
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
        >
          {filteredGrouped.length === 0 && searchQuery.trim() ? (
            <View style={styles.noResults}>
              <MaterialCommunityIcons name="text-search" size={48} color={colors.border} />
              <Text style={styles.noResultsText}>No quotes found :/</Text>
              <Text style={styles.noResultsSub}>Try a different title, author or quote</Text>
            </View>
          ) : null}
          {filteredGrouped.map((group) => (
            <View key={group.bookId} style={styles.bookGroup}>

              <View style={styles.bookHeader}>
                <View style={styles.bookInfo}>
                  <Text style={styles.bookTitle} numberOfLines={1}>
                    {group.bookTitle || "Untitled"}
                  </Text>
                  {group.bookAuthor ? (
                    <Text style={styles.bookAuthor} numberOfLines={1}>
                      {group.bookAuthor}
                    </Text>
                  ) : null}
                </View>
                <Pressable
                  style={styles.quoteAddButton}
                  onPress={() => handleQuickAddQuote(group)}
                >
                  <MaterialCommunityIcons name="plus" size={18} color={colors.primary} />
                </Pressable>
              </View>

              <View style={styles.quotesContainer}>
                {group.quotes.map((q, index) => (
                  <View key={q.id} style={styles.quoteRow}>

                    <View style={styles.accentColumn}>
                      <View style={styles.accentDot} />
                      {index < group.quotes.length - 1 && (
                        <View style={styles.accentLine} />
                      )}
                    </View>

                    <View style={styles.quoteContent}>
                      <Text style={styles.quoteText}>"{q.text}"</Text>
                      <Pressable
                        style={styles.deleteButton}
                        onPress={() => handleDeleteQuote(q)}
                      >
                        <MaterialCommunityIcons
                          name="trash-can-outline"
                          size={16}
                          color={colors.mutedText}
                        />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>

      <Pressable style={styles.addButton} onPress={openPicker}>
        <Text style={styles.addButtonText}>+</Text>
      </Pressable>

      
      <Modal
        transparent
        visible={isPickerOpen}
        animationType="fade"
        onRequestClose={() => setIsPickerOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Pick a Book</Text>
              <Pressable
                style={styles.closeButton}
                onPress={() => setIsPickerOpen(false)}
              >
                <Text style={styles.closeButtonText}>x</Text>
              </Pressable>
            </View>

            {books.length === 0 ? (
              <View style={styles.noBooks}>
                <MaterialCommunityIcons
                  name="bookshelf"
                  size={40}
                  color={colors.border}
                />
                <Text style={styles.noBooksText}>No books in your library.</Text>
                <Text style={styles.noBooksSubtext}>
                  Add a book in the Library tab first.
                </Text>
              </View>
            ) : (
              <ScrollView keyboardShouldPersistTaps="handled">
                {books.map((book) => (
                  <Pressable
                    key={book.id}
                    style={styles.bookOption}
                    onPress={() => handleBookSelected(book)}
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

      
      <Modal
        transparent
        visible={isQuoteInputOpen}
        animationType="fade"
        onRequestClose={() => setIsQuoteInputOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle} numberOfLines={1}>
                {selectedBook?.title || "Add Quote"}
              </Text>
              <Pressable
                style={styles.closeButton}
                onPress={() => setIsQuoteInputOpen(false)}
              >
                <Text style={styles.closeButtonText}>x</Text>
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Quote</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              multiline
              placeholder="Type the quote here…"
              placeholderTextColor={colors.mutedText}
              value={quoteText}
              onChangeText={setQuoteText}
              autoFocus
            />

            <Pressable style={styles.saveButton} onPress={handleSaveQuote}>
              <Text style={styles.saveButtonText}>Save Quote</Text>
            </Pressable>
          </View>
        </View>
      </Modal>


      <Modal
        transparent
        visible={!!quoteToDelete}
        animationType="fade"
        onRequestClose={() => setQuoteToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.confirmIconWrap}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={36}
                color={colors.danger}
              />
            </View>
            <Text style={styles.confirmTitle}>Remove Quote?</Text>
            <Text style={styles.confirmBody} numberOfLines={4}>
              {quoteToDelete ? `"${quoteToDelete.text}"` : ""}
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setQuoteToDelete(null)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.confirmDeleteButton}
                onPress={confirmDeleteQuote}
              >
                <Text style={styles.confirmDeleteText}>Remove</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  noResults: {
    alignItems: "center",
    paddingTop: 48,
    gap: 10,
  },
  noResultsText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  noResultsSub: {
    color: colors.mutedText,
    fontSize: 14,
    textAlign: "center",
  },




  list: {
    gap: 24,
    paddingBottom: 100,
  },

  bookGroup: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  bookHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bookInfo: {
    flex: 1,
    gap: 2,
  },
  bookTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  bookAuthor: {
    color: colors.mutedText,
    fontSize: 13,
  },
  quoteAddButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },


  quotesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 0,
  },
  quoteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
    gap: 12,
  },


  accentColumn: {
    alignItems: "center",
    width: 10,
    paddingTop: 5,
    alignSelf: "stretch",
  },
  accentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  accentLine: {
    flex: 1,
    width: 2,
    marginTop: 4,
    backgroundColor: colors.primarySoft,
    borderRadius: 1,
  },


  quoteContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  quoteText: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    fontStyle: "italic",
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
  closeButton: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 80 ,
    backgroundColor: colors.primarySoft,
  },
  closeButtonText: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 22,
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
  noBooks: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 10,
  },
  noBooksText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  noBooksSubtext: {
    color: colors.mutedText,
    fontSize: 14,
    textAlign: "center",
  },


  fieldLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    color: colors.text,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: colors.background,
  },
  multilineInput: {
    minHeight: 120,
    paddingTop: 12,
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
    marginBottom: 10,
  },
  confirmBody: {
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 20,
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
