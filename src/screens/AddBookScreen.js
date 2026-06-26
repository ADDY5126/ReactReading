import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { fonts } from "../constants/fonts";

export default function AddBookScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Add Book</Text>
      <Text style={styles.body}>A form for adding a new book will go here.</Text>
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
  },
  body: {
    color: colors.mutedText,
    fontSize: 16,
    marginTop: 8,
  },
});

