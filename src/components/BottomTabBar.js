import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { fonts } from "../constants/fonts";

const tabs = [
  { id: "home", label: "Home", icon: "home-outline" },
  { id: "library", label: "Library", icon: "bookshelf" },
  { id: "quotes", label: "Quotes", icon: "format-quote-close" },
  { id: "dictionary", label: "Dictionary", icon: "book-alphabet" },
];

export default function BottomTabBar({ activeTab, onChangeTab }) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <Pressable
            key={tab.id}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => onChangeTab(tab.id)}
          >
            <MaterialCommunityIcons
              name={tab.icon}
              size={26}
              color={isActive ? colors.primary : colors.mutedText}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    marginHorizontal: 16,
    marginBottom: 28,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 25,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    borderRadius: 8,
    gap: 3,
  },
  activeTab: {
    backgroundColor: colors.primarySoft,
  },
  label: {
    color: colors.mutedText,
    fontSize: 12,
    fontFamily: fonts.title,
  },
  activeLabel: {
    color: colors.primary,
  },
});
