import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import useDailySummary from "hooks/analytics/useDailySummary";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

const SummaryBanner = () => {
  const router = useRouter();
  const { data } = useDailySummary();
  const Colors = useThemeColors();
  const isDarkMode = useIsDarkMode();

  if (!data) return null;

  return (
    <TouchableOpacity
      onPress={() =>
        router.push("/(protected)/(tabs)/(overview)/daily-summary")
      }
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.banner,
          isDarkMode
            ? {
                backgroundColor: Colors.purple.light,
                borderColor: Colors.purple.border,
              }
            : styles.bannerLight,
        ]}
      >
        <Ionicons
          name="time-outline"
          size={18}
          color={isDarkMode ? Colors.purple.medium : "rgba(255,255,255,0.85)"}
        />
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              { color: isDarkMode ? Colors.ui.text : Colors.white },
            ]}
          >
            Yesterday's Summary is Ready
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={isDarkMode ? Colors.ui.textSecondary : "rgba(255,255,255,0.7)"}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
  },
  bannerLight: {
    experimental_backgroundImage: "linear-gradient(to right, #7C3AED, #8B5CF6)",
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "white",
  },
});

export default SummaryBanner;
