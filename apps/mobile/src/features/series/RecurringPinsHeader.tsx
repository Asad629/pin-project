import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { HeaderLeft } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useHasPermission } from "src/stores";

interface RecurringPinsHeaderProps {
  onFiltersPress: () => void;
  activeFilterCount: number;
}

export default function RecurringPinsHeader({
  onFiltersPress,
  activeFilterCount,
}: RecurringPinsHeaderProps) {
  const Colors = useThemeColors();
  const router = useRouter();
  const canWritePins = useHasPermission("pins.write");

  return (
    <View
      style={[
        styles.headerContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.titleContainer}>
          <HeaderLeft />
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            Recurring Pins
          </Text>
        </View>
        <View style={styles.buttonsContainer}>
          {canWritePins && (
            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/(protected)/series/new");
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name="add-circle-outline"
                size={25}
                color={Colors.ui.textMuted}
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/more/recurring-pins/searchSeries");
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="search-outline"
              size={25}
              color={Colors.ui.textMuted}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onFiltersPress();
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="funnel-outline"
              size={22}
              color={Colors.ui.textMuted}
            />
            {activeFilterCount > 0 && (
              <View
                style={[
                  styles.filterBadge,
                  { backgroundColor: Colors.blue.medium },
                ]}
              >
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minHeight: 40,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  buttonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  button: {
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  filterBadge: {
    position: "absolute",
    top: 0,
    right: -4,
    borderRadius: 4,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
});
