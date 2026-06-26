import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { getStatusLabel } from "../utils/bookStatus";

export default function BookCard({ book }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>{book.author}</Text>
      <Text style={styles.status}>{getStatusLabel(book.status)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  author: {
    color: colors.mutedText,
    fontSize: 14,
  },
  status: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
});

