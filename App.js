import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, SafeAreaView, StatusBar, StyleSheet, View } from "react-native";
import { useFonts } from "expo-font";
import {
  PlayfairDisplay_700Bold,
  PlayfairDisplay_700Bold_Italic,
} from "@expo-google-fonts/playfair-display";

import BottomTabBar from "./src/components/BottomTabBar";
import HomeScreen from "./src/screens/HomeScreen";
import LibraryScreen from "./src/screens/LibraryScreen";
import QuotesScreen from "./src/screens/QuotesScreen";
import DictionaryScreen from "./src/screens/DictionaryScreen";
import { colors } from "./src/constants/colors";
import { computeNewStreak, DEFAULT_STREAK, todayString } from "./src/utils/streak";

const STORAGE_KEYS = {
  books: "&uote_books",
  quotes: "&uote_quotes",
  words: "&uote_words",
  streak: "&uote_streak",
};

export default function App() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_700Bold,
    PlayfairDisplay_700Bold_Italic,
  });

  const [activeTab, setActiveTab] = useState("home");
  const [books, setBooks] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [words, setWords] = useState([]);
  const [streak, setStreak] = useState(DEFAULT_STREAK);

  // Prevents save effects from firing before load has finished
  const hasLoaded = useRef(false);


  useEffect(() => {
    async function loadData() {
      try {
        const savedBooks = await AsyncStorage.getItem(STORAGE_KEYS.books);
        const savedQuotes = await AsyncStorage.getItem(STORAGE_KEYS.quotes);
        const savedWords = await AsyncStorage.getItem(STORAGE_KEYS.words);
        const savedStreak = await AsyncStorage.getItem(STORAGE_KEYS.streak);
        if (savedBooks !== null) setBooks(JSON.parse(savedBooks));
        if (savedQuotes !== null) setQuotes(JSON.parse(savedQuotes));
        if (savedWords !== null) setWords(JSON.parse(savedWords));
        if (savedStreak !== null) setStreak(JSON.parse(savedStreak));
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        hasLoaded.current = true;
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!hasLoaded.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.books, JSON.stringify(books)).catch(
      (e) => console.error("Failed to save books:", e)
    );
  }, [books]);

  useEffect(() => {
    if (!hasLoaded.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.quotes, JSON.stringify(quotes)).catch(
      (e) => console.error("Failed to save quotes:", e)
    );
  }, [quotes]);

  useEffect(() => {
    if (!hasLoaded.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.words, JSON.stringify(words)).catch(
      (e) => console.error("Failed to save words:", e)
    );
  }, [words]);

  useEffect(() => {
    if (!hasLoaded.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.streak, JSON.stringify(streak)).catch(
      (e) => console.error("Failed to save streak:", e)
    );
  }, [streak]);

  const markReadToday = useCallback(() => {
    setStreak((current) => {
      const { newStreak } = computeNewStreak(current, todayString());
      return newStreak;
    });
  }, []);

  function renderScreen() {
    if (activeTab === "library") return <LibraryScreen books={books} setBooks={setBooks} />;
    if (activeTab === "quotes") return <QuotesScreen books={books} quotes={quotes} setQuotes={setQuotes} />;
    if (activeTab === "dictionary") return <DictionaryScreen words={words} setWords={setWords} />;
    return <HomeScreen books={books} quotes={quotes} setQuotes={setQuotes} words={words} setWords={setWords} streak={streak} markReadToday={markReadToday} />;
  }

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>{renderScreen()}</View>
      <BottomTabBar activeTab={activeTab} onChangeTab={setActiveTab} />
      <StatusBar barStyle="dark-content" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  content: {
    flex: 1,
  },
});
