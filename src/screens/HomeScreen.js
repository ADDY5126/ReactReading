import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "../constants/colors";
import { fonts } from "../constants/fonts";
import { todayString } from "../utils/streak";
import BookPickerModal from "../components/BookPickerModal";
import AddQuoteModal from "../components/AddQuoteModal";
import AddWordModal from "../components/AddWordModal";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function pickRandom(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function FlameIcon({ colored, pulsing }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!pulsing) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.18,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulsing, pulse]);

  return (
    <Animated.View style={{ transform: [{ scale: pulse }] }}>
      <MaterialCommunityIcons
        name="fire"
        size={34}
        color={colored ? "#F97316" : colors.border}
      />
    </Animated.View>
  );
}

/** Individual day pip for the last-7-days mini calendar */
function DayPip({ label, filled }) {
  return (
    <View style={styles.dayPipWrap}>
      <View style={[styles.dayPip, filled && styles.dayPipFilled]}>
        {filled && (
          <MaterialCommunityIcons name="check" size={10} color="#fff" />
        )}
      </View>
      <Text style={styles.dayPipLabel}>{label}</Text>
    </View>
  );
}

function StreakCard({ streak, markReadToday }) {
  const { count = 0, longestStreak = 0, lastReadDate = null } = streak || {};
  const readToday = lastReadDate === todayString();

  // Scale-bounce animation on "Read Today" tap
  const btnScale = useRef(new Animated.Value(1)).current;

  function handlePress() {
    if (readToday) return;
    Animated.sequence([
      Animated.timing(btnScale, {
        toValue: 0.93,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(btnScale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
    markReadToday();
  }

  // Build last-7-days indicators
  const days = useMemo(() => {
    const labels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const result = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;
      // A day is "filled" if it is the lastReadDate AND the streak covers it,
      // OR if it's today and they already read.
      const filled =
        readToday && i === 0
          ? true
          : dateStr === lastReadDate
          ? true
          : false;
      result.push({ label: labels[d.getDay()], filled, dateStr });
    }
    return result;
  }, [lastReadDate, readToday]);

  const isColored = count >= 1;  // flame turns orange
  const isActive = count >= 7;   // pulse + card glow kick in

  return (
    <View
      style={[
        styles.streakCard,
        isActive && styles.streakCardActive,
      ]}
    >
  
      <View style={styles.streakHeader}>
        <View style={styles.streakLeft}>
          <FlameIcon colored={isColored} pulsing={isActive} />
          <View style={styles.streakTextWrap}>
            <Text style={styles.streakCount}>
              {count} <Text style={styles.streakDayWord}>day{count !== 1 ? "s" : ""}</Text>
            </Text>
            <Text style={styles.streakSubtitle}>
              {count === 0
                ? "Start your streak today!"
                : count === 1
                ? "Great start :)"
                : `${count} days in a row! `}
            </Text>
          </View>
        </View>

        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            onPress={handlePress}
            style={[styles.readTodayBtn, readToday && styles.readTodayBtnDone]}
          >
            <MaterialCommunityIcons
              name={readToday ? "check-circle" : "book-open-variant"}
              size={16}
              color={readToday ? "#356859" : "#fff"}
            />
            <Text
              style={[
                styles.readTodayText,
                readToday && styles.readTodayTextDone,
              ]}
            >
              {readToday ? "Read!" : "Read Today"}
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {/* 7-day mini calendar */}
      <View style={styles.daysRow}>
        {days.map((d) => (
          <DayPip key={d.dateStr} label={d.label} filled={d.filled} />
        ))}
      </View>

      <View style={styles.bestRow}>
        <MaterialCommunityIcons name="trophy-outline" size={14} color="#F97316" />
        <Text style={styles.bestLabel}>Best streak</Text>
        <Text style={styles.bestValue}>
          {longestStreak} day{longestStreak !== 1 ? "s" : ""}
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen({
  books,
  quotes,
  setQuotes,
  words,
  setWords,
  streak,
  markReadToday,
}) {
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isWordOpen, setIsWordOpen] = useState(false);

  const randomQuote = useMemo(() => pickRandom(quotes), [quotes]);
  const randomWord = useMemo(() => pickRandom(words), [words]);

  function openQuoteFlow() {
    setSelectedBook(null);
    setPickerOpen(true);
  }

  function handleBookSelected(book) {
    setSelectedBook(book);
    setPickerOpen(false);
    setIsQuoteOpen(true);
  }

  function handleSaveQuote(text) {
    setQuotes((c) => [
      ...c,
      {
        id: Date.now().toString(),
        bookId: selectedBook.id,
        bookTitle: selectedBook.title,
        bookAuthor: selectedBook.author,
        text,
      },
    ]);
    setIsQuoteOpen(false);
    setSelectedBook(null);
  }

  function openWordModal() {
    setIsWordOpen(true);
  }

  function handleSaveWord(word, meaning) {
    setWords((c) => [
      ...c,
      {
        id: Date.now().toString(),
        word,
        meaning,
      },
    ]);
    setIsWordOpen(false);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.greeting}>{getGreeting()} </Text>

      {/* ── Streak Card ── */}
      <StreakCard streak={streak} markReadToday={markReadToday} />

      <View style={styles.actionRow}>
        <Pressable style={[styles.actionCard, styles.actionCardQuote]} onPress={openQuoteFlow}>
          <MaterialCommunityIcons name="format-quote-open" size={28} color={colors.primary} />
          <Text style={styles.actionLabel}>Add Quote</Text>
          <Text style={styles.actionHint}>Add a new quote</Text>
        </Pressable>

        <Pressable style={[styles.actionCard, styles.actionCardWord]} onPress={openWordModal}>
          <MaterialCommunityIcons name="book-alphabet" size={28} color="#7C5CBF" />
          <Text style={styles.actionLabel}>Add Word</Text>
          <Text style={styles.actionHint}>Add a new word</Text>
        </Pressable>
      </View>

      {randomQuote ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="format-quote-close" size={18} color={colors.primary} />
            <Text style={styles.sectionTitle}>Quote </Text>
          </View>
          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>"{randomQuote.text}"</Text>
            {randomQuote.bookTitle ? (
              <Text style={styles.quoteSource}>— {randomQuote.bookTitle}{randomQuote.bookAuthor ? `, ${randomQuote.bookAuthor}` : ""}</Text>
            ) : null}
          </View>
        </View>
      ) : null}

      {randomWord ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="book-alphabet" size={18} color="#7C5CBF" />
            <Text style={styles.sectionTitle}>Word </Text>
          </View>
          <View style={styles.wordCard}>
            <Text style={styles.wordText}>{randomWord.word}</Text>
            <Text style={styles.wordMeaning}>{randomWord.meaning}</Text>
          </View>
        </View>
      ) : null}

      <BookPickerModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        books={books}
        onSelectBook={handleBookSelected}
      />

      <AddQuoteModal
        visible={isQuoteOpen}
        onClose={() => {
          setIsQuoteOpen(false);
          setSelectedBook(null);
        }}
        selectedBook={selectedBook}
        onSave={handleSaveQuote}
      />

      <AddWordModal
        visible={isWordOpen}
        onClose={() => setIsWordOpen(false)}
        onSave={handleSaveWord}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },

  greeting: {
    color: colors.text,
    fontSize: 30,
    fontFamily: fonts.title,
    marginTop: 4,
    marginBottom: 30,
  },
  sub: {
    color: colors.mutedText,
    fontSize: 15,
    marginTop: 6,
    marginBottom: 20,
  },

  // ── Streak Card ──────────────────────────────────────────
  streakCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 14,
  },
  // Applied only when streak >= 7
  streakCardActive: {
    borderColor: "#FDDCB5",
    shadowColor: "#F97316",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
  },
  streakHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  streakLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  streakTextWrap: {
    flex: 1,
  },
  streakCount: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    lineHeight: 26,
  },
  streakDayWord: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.mutedText,
  },
  streakSubtitle: {
    fontSize: 12,
    color: colors.mutedText,
    marginTop: 2,
  },

  // Read Today button
  readTodayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 50,
  },
  readTodayBtnDone: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  readTodayText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  readTodayTextDone: {
    color: colors.primary,
  },

  // 7-day pips
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  dayPipWrap: {
    alignItems: "center",
    gap: 4,
  },
  dayPip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dayPipFilled: {
    backgroundColor: "#F97316",
    borderColor: "#F97316",
  },
  dayPipLabel: {
    fontSize: 10,
    color: colors.mutedText,
    fontWeight: "600",
  },


  // Best streak stat row
  bestRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF7ED",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  bestLabel: {
    flex: 1,
    fontSize: 12,
    color: colors.mutedText,
    fontWeight: "600",
  },
  bestValue: {
    fontSize: 13,
    color: "#F97316",
    fontWeight: "800",
  },

  // Quick-action cards
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
  },
  actionCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  actionCardQuote: {
    backgroundColor: colors.primarySoft,
  },
  actionCardWord: {
    backgroundColor: "#F0E9FF",
  },
  actionLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 4,
  },
  actionHint: {
    color: colors.mutedText,
    fontSize: 12,
    lineHeight: 16,
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  // Quote card
  quoteCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    gap: 8,
  },
  quoteText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 23,
    fontStyle: "italic",
  },
  quoteSource: {
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: "600",
  },

  // Word card
  wordCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: "#7C5CBF",
    gap: 6,
  },
  wordText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  wordMeaning: {
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 20,
  },
});
