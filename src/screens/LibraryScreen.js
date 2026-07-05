import DateTimePicker from "@react-native-community/datetimepicker";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Pacifico_400Regular } from "@expo-google-fonts/pacifico";
import { useState } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { colors } from "../constants/colors";
import { fonts } from "../constants/fonts";


const cardBgSwatches = [
  "#FFFFFF",
  "#F7F4EE",
  "#E8F4FD",
  "#FFF4CC",
  "#E2F3E8",
  "#FCE1E1",
  "#F0E6FF",
  "#FFE8D6",
  "#2C2C2E",
];

const textSwatches = [
  "#202124",
  "#1A3A5C",
  "#1F7A3A",
  "#C78A00",
  "#FFD600",
  "#8A3A00",
  "#5A0080",
  "#A83232",
  "#FFFFFF",
  "#6B7280",
];


const initialAddForm = {
  title: "",
  author: "",
  pages: "",
  startedDate: null,
};

const emptyReadingDetails = {
  status: "Reading",
  finishedDate: null,
  favoriteQuote: "",
  notes: "",
  rating: 0,
  cardBgColor: "#FFFFFF",
  textColor: "#202124",
};

const readingStatuses = ["Completed", "Reading", "Shelved"];

const statusColors = {
  Completed: { background: "#E2F3E8", text: "#1F7A3A" },
  Reading: { background: "#FFF4CC", text: "#8A6500" },
  Shelved: { background: "#FCE1E1", text: "#A83232" },
};


function formatDate(date, placeholder) {
  if (!date) return placeholder;
  // AsyncStorage stores dates as ISO strings, not Date objects.
  // new Date() handles both cases — a real Date stays a Date, a string gets converted.
  return new Date(date).toLocaleDateString();
}

function getDisplayValue(value) {
  return value || "-";
}

function getStatusStyle(status) {
  return statusColors[status] || statusColors.Reading;
}

function getDaysTaken(startedDate, finishedDate) {
  if (!startedDate || !finishedDate) return null;
  const start = new Date(startedDate);
  const end = new Date(finishedDate);
  const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
  if (days < 0) return null;
  return days === 1 ? "1 day" : `${days} days`;
}


function SwatchRow({ swatches, selected, onSelect }) {
  return (
    <View style={swatchStyles.row}>
      {swatches.map((color) => {
        const isSelected = selected === color;
        return (
          <Pressable
            key={color}
            style={[
              swatchStyles.swatch,
              { backgroundColor: color },
              isSelected && swatchStyles.swatchSelected,
            ]}
            onPress={() => onSelect(color)}
          >
            {isSelected && (
              <MaterialCommunityIcons
                name="check"
                size={14}
                color={color === "#FFFFFF" || color === "#F7F4EE" || color === "#FFF4CC" || color === "#E8F4FD" || color === "#E2F3E8" || color === "#FCE1E1" || color === "#F0E6FF" || color === "#FFE8D6" || color === "#FFD600" ? "#202124" : "#FFFFFF"}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const swatchStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  swatchSelected: {
    borderColor: colors.primary,
    borderWidth: 2.5,
  },
});


export default function LibraryScreen({ books, setBooks }) {
  const [fontsLoaded] = useFonts({
    Ultra_400Regular: require("@expo-google-fonts/ultra/400Regular/Ultra_400Regular.ttf"),
    Pacifico_400Regular,
  });
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [activeDateField, setActiveDateField] = useState(null);
  const [addForm, setAddForm] = useState(initialAddForm);
  const [editForm, setEditForm] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  if (!fontsLoaded) return null;

  const editingBook = books.find((book) => book.id === editingBookId);

  const filteredBooks = searchQuery.trim()
    ? books.filter((book) => {
        const q = searchQuery.toLowerCase();
        return (
          (book.title && book.title.toLowerCase().includes(q)) ||
          (book.author && book.author.toLowerCase().includes(q))
        );
      })
    : books;

  function updateAddForm(field, value) {
    setAddForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function updateEditForm(field, value) {
    setEditForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function openAddBookPopup() {
    setAddForm(initialAddForm);
    setActiveDateField(null);
    setIsAddBookOpen(true);
  }

  function closeAddBookPopup() {
    setIsAddBookOpen(false);
    setActiveDateField(null);
  }

  function openEditBookPopup(book) {
    setEditForm({
      title: book.title,
      author: book.author,
      pages: book.pages || "",
      status: book.status,
      startedDate: book.startedDate,
      finishedDate: book.finishedDate,
      favoriteQuote: book.favoriteQuote,
      notes: book.notes,
      rating: book.rating,
      cardBgColor: book.cardBgColor || "#FFFFFF",
      textColor: book.textColor || "#202124",
    });
    setEditingBookId(book.id);
    setActiveDateField(null);
  }

  function closeEditBookPopup() {
    setEditingBookId(null);
    setEditForm(null);
    setActiveDateField(null);
  }

  function handleDateChange(event, selectedDate) {
    if (Platform.OS === "android") {
      setActiveDateField(null);
      if (event.type === "dismissed") return;
    }
    if (!selectedDate || !activeDateField) return;
    if (activeDateField === "addStartedDate") {
      updateAddForm("startedDate", selectedDate);
      return;
    }
    updateEditForm(activeDateField, selectedDate);
  }

  function handleAddBook() {
    const newBook = {
      id: Date.now().toString(),
      ...addForm,
      ...emptyReadingDetails,
    };
    setBooks((currentBooks) => [newBook, ...currentBooks]);
    closeAddBookPopup();
  }

  function handleSaveBookDetails() {
    setBooks((currentBooks) =>
      currentBooks.map((book) => {
        if (book.id !== editingBookId) return book;
        return { ...book, ...editForm };
      }),
    );
    closeEditBookPopup();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Library</Text>

      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.mutedText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title or author"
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

      <ScrollView contentContainerStyle={styles.bookList} showsVerticalScrollIndicator={false}>
        {filteredBooks.length === 0 && searchQuery.trim() ? (
          <View style={styles.noResults}>
            <MaterialCommunityIcons name="book-search-outline" size={48} color={colors.border} />
            <Text style={styles.noResultsText}>No books found :/ </Text>
            <Text style={styles.noResultsSub}>Try a different title or author name</Text>
          </View>
        ) : null}
        {filteredBooks.map((book) => {
          const cardBg = book.cardBgColor || "#FFFFFF";
          const titleColor = book.textColor || "#202124";
          const authorColor = book.textColor ? book.textColor + "AA" : "#6B7280";
          const borderColor = book.textColor || "#202124";

          return (
            <View key={book.id} style={[styles.bookCard, { backgroundColor: cardBg, borderColor }]}>
              <Pressable onPress={() => openEditBookPopup(book)}>
                <Text style={[styles.bookTitle, { color: titleColor }]}>
                  {getDisplayValue(book.title)}
                </Text>
                <Text style={[styles.bookAuthor, { color: authorColor }]}>
                  {getDisplayValue(book.author)}
                </Text>

                <View style={styles.chipList}>
                  <View style={[styles.infoChip, { borderColor: titleColor }]}>
                    <MaterialCommunityIcons name="book-open-page-variant-outline" size={17} color={titleColor} />
                    <Text style={[styles.infoChipText, { color: titleColor }]}>{getDisplayValue(book.pages)}</Text>
                  </View>

                  {(() => {
                    const days = getDaysTaken(book.startedDate, book.finishedDate);
                    return days ? (
                      <View style={[styles.infoChip, { borderColor: titleColor }]}>
                        <MaterialCommunityIcons name="clock-outline" size={17} color={titleColor} />
                        <Text style={[styles.infoChipText, { color: titleColor }]}>{days}</Text>
                      </View>
                    ) : null;
                  })()}

                  <View style={[styles.infoChip, { backgroundColor: getStatusStyle(book.status).background, borderColor: getStatusStyle(book.status).text }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusStyle(book.status).text }]} />
                    <Text style={[styles.infoChipText, { color: getStatusStyle(book.status).text }]}>
                      {book.status}
                    </Text>
                  </View>

                  {book.rating > 0 && (
                    <View style={[styles.infoChip, { borderColor: titleColor }]}>
                      <MaterialCommunityIcons name="star" size={17} color="#C78A00" />
                      <Text style={[styles.infoChipText, { color: titleColor }]}>{book.rating}/5</Text>
                    </View>
                  )}
                </View>
              </Pressable>

              {book.favoriteQuote && (
                <Text style={[styles.favoriteQuote, { color: titleColor, borderLeftColor: titleColor }]} numberOfLines={2}>
                  "{book.favoriteQuote}"
                </Text>
              )}
            </View>
          );
        })}
      </ScrollView>

      <Pressable style={styles.addButton} onPress={openAddBookPopup}>
        <Text style={styles.addButtonText}>+</Text>
      </Pressable>


      <Modal transparent visible={isAddBookOpen} animationType="fade" onRequestClose={closeAddBookPopup}>
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Whatcha Reading?!</Text>
              <Pressable style={styles.closeButton} onPress={closeAddBookPopup}>
                <Text style={styles.closeButtonText}>x</Text>
              </Pressable>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <TextInput
                style={styles.input}
                placeholder="Book Name"
                placeholderTextColor={colors.mutedText}
                value={addForm.title}
                onChangeText={(value) => updateAddForm("title", value)}
              />
              <TextInput
                style={styles.input}
                placeholder="Author"
                placeholderTextColor={colors.mutedText}
                value={addForm.author}
                onChangeText={(value) => updateAddForm("author", value)}
              />
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                placeholder="Number of Pages"
                placeholderTextColor={colors.mutedText}
                value={addForm.pages}
                onChangeText={(value) => updateAddForm("pages", value)}
              />
              <Pressable style={styles.dateButton} onPress={() => setActiveDateField("addStartedDate")}>
                <Text style={[styles.dateButtonText, !addForm.startedDate && styles.placeholderText]}>
                  {formatDate(addForm.startedDate, "Starting Date (optional)")}
                </Text>
              </Pressable>

              {activeDateField === "addStartedDate" && (
                <DateTimePicker
                  value={addForm.startedDate ? new Date(addForm.startedDate) : new Date()}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={handleDateChange}
                />
              )}

              <Pressable style={styles.saveButton} onPress={handleAddBook}>
                <Text style={styles.saveButtonText}>Add Book</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>


      <Modal transparent visible={Boolean(editForm)} animationType="fade" onRequestClose={closeEditBookPopup}>
        <View style={styles.modalOverlay}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>{editingBook?.title || "Book Details"}</Text>
              <Pressable style={styles.closeButton} onPress={closeEditBookPopup}>
                <Text style={styles.closeButtonText}>x</Text>
              </Pressable>
            </View>

            {editForm && (
              <ScrollView keyboardShouldPersistTaps="handled">


                <Text style={styles.fieldLabel}>Book Title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Book Title"
                  placeholderTextColor={colors.mutedText}
                  value={editForm.title}
                  onChangeText={(value) => updateEditForm("title", value)}
                />

                <Text style={styles.fieldLabel}>Author</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Author"
                  placeholderTextColor={colors.mutedText}
                  value={editForm.author}
                  onChangeText={(value) => updateEditForm("author", value)}
                />

                <Text style={styles.fieldLabel}>Number of Pages</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  placeholder="Number of Pages"
                  placeholderTextColor={colors.mutedText}
                  value={editForm.pages}
                  onChangeText={(value) => updateEditForm("pages", value)}
                />


                <Text style={styles.fieldLabel}>Card Background Color</Text>
                <SwatchRow
                  swatches={cardBgSwatches}
                  selected={editForm.cardBgColor}
                  onSelect={(color) => updateEditForm("cardBgColor", color)}
                />


                <Text style={styles.fieldLabel}>Text Color</Text>
                <SwatchRow
                  swatches={textSwatches}
                  selected={editForm.textColor}
                  onSelect={(color) => updateEditForm("textColor", color)}
                />


                <Text style={styles.fieldLabel}>Display quote</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  multiline
                  placeholder="Favourite line to show on this card"
                  placeholderTextColor={colors.mutedText}
                  value={editForm.favoriteQuote}
                  onChangeText={(value) => updateEditForm("favoriteQuote", value)}
                />


                <Text style={styles.fieldLabel}>Status</Text>
                <View style={styles.statusOptions}>
                  {readingStatuses.map((status) => {
                    const isSelected = editForm.status === status;
                    return (
                      <Pressable
                        key={status}
                        style={[styles.statusOption, isSelected && styles.selectedStatusOption]}
                        onPress={() => updateEditForm("status", status)}
                      >
                        <Text style={[styles.statusOptionText, isSelected && styles.selectedStatusOptionText]}>
                          {status}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>


                <Text style={styles.fieldLabel}>Started Date</Text>
                <Pressable style={styles.dateButton} onPress={() => setActiveDateField("startedDate")}>
                  <Text style={[styles.dateButtonText, !editForm.startedDate && styles.placeholderText]}>
                    {formatDate(editForm.startedDate, "Started Date")}
                  </Text>
                </Pressable>

                <Text style={styles.fieldLabel}>Finished Date</Text>
                <Pressable style={styles.dateButton} onPress={() => setActiveDateField("finishedDate")}>
                  <Text style={[styles.dateButtonText, !editForm.finishedDate && styles.placeholderText]}>
                    {formatDate(editForm.finishedDate, "Finished Date")}
                  </Text>
                </Pressable>


                <Text style={styles.fieldLabel}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  multiline
                  placeholder="Notes"
                  placeholderTextColor={colors.mutedText}
                  value={editForm.notes}
                  onChangeText={(value) => updateEditForm("notes", value)}
                />


                <Text style={styles.fieldLabel}>Rating</Text>
                <View style={styles.starRow}>
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Pressable key={rating} style={styles.starButton} onPress={() => updateEditForm("rating", rating)}>
                      <MaterialCommunityIcons
                        name={editForm.rating >= rating ? "star" : "star-outline"}
                        size={32}
                        color={editForm.rating >= rating ? "#C78A00" : colors.mutedText}
                      />
                    </Pressable>
                  ))}
                </View>

                {activeDateField && activeDateField !== "addStartedDate" && (
                  <DateTimePicker
                    value={editForm[activeDateField] ? new Date(editForm[activeDateField]) : new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "calendar" : "default"}
                    onChange={handleDateChange}
                  />
                )}

                <Pressable style={styles.saveButton} onPress={handleSaveBookDetails}>
                  <Text style={styles.saveButtonText}>Save Details</Text>
                </Pressable>
              </ScrollView>
            )}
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
  },
  body: {
    color: colors.mutedText,
    fontSize: 16,
    marginTop: 8,
  },
  bookList: {
    gap: 12,
    paddingTop: 20,
    paddingBottom: 96,
  },
  bookCard: {
    borderWidth: 4,
    borderRadius: 30,
    padding: 16,
    backgroundColor: colors.surface,
  },
  bookTitle: {
    color: colors.text,
    fontSize: 28,
    fontFamily: "Ultra_400Regular",
  },
  bookAuthor: {
    color: colors.mutedText,
    fontSize: 20,
    marginTop: 4,
    fontFamily: "Pacifico_400Regular",
  },
  chipList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  infoChip: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 100,
    paddingHorizontal: 10,
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  infoChipText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  favoriteQuote: {
    fontSize: 15,
    marginTop: 16,
    lineHeight: 22,
    fontStyle: "italic",
    paddingLeft: 10,
    borderLeftWidth: 3,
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
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(32, 33, 36, 0.35)",
  },
  popup: {
    width: "100%",
    maxHeight: "86%",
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
    fontSize: 22,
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
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    color: colors.text,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: colors.background,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  statusOptions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  statusOption: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  selectedStatusOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  statusOptionText: {
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: "700",
  },
  selectedStatusOptionText: {
    color: colors.primary,
  },
  starRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  starButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  multilineInput: {
    minHeight: 84,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  dateButton: {
    minHeight: 48,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    marginBottom: 12,
    backgroundColor: colors.background,
  },
  dateButtonText: {
    color: colors.text,
    fontSize: 16,
  },
  placeholderText: {
    color: colors.mutedText,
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
