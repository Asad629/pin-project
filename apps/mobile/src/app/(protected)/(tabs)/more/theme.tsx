import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  useSetThemePreference,
  useThemePreference,
  type ThemePreference,
} from "src/stores/themeStore";

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function ThemeScreen() {
  const colors = useThemeColors();
  const preference = useThemePreference();
  const setPreference = useSetThemePreference();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.ui.background }]}>
      <View
        style={[styles.optionsContainer, { backgroundColor: colors.ui.card }]}
      >
        {OPTIONS.map((option, index) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.option,
              index < OPTIONS.length - 1 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.ui.separator,
              },
            ]}
            onPress={() => {
              setPreference(option.value);
              router.back();
            }}
            activeOpacity={0.6}
          >
            <Text style={[styles.optionLabel, { color: colors.ui.text }]}>
              {option.label}
            </Text>
            {preference === option.value && (
              <Ionicons name="checkmark" size={22} color={colors.blue.medium} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  optionsContainer: {
    borderRadius: 10,
    marginHorizontal: 20,
    overflow: "hidden",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  optionLabel: {
    fontSize: 17,
  },
});
