import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useThemeColors } from "src/hooks/useThemeColors";

interface BottomSheetHeaderProps {
  count: number;
  label: string;
  filters: {
    hasActive: boolean;
    clearAll: () => void;
  };
  isLoading?: boolean;
  style?: ViewStyle | ViewStyle[];
}

const BottomSheetHeader = ({
  count,
  label,
  filters: { hasActive, clearAll },
  isLoading = false,
  style,
}: BottomSheetHeaderProps) => {
  const Colors = useThemeColors();

  return (
    <View style={style}>
      <View style={styles.headerContainer}>
        <View style={styles.countContainer}>
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.ui.textMuted} />
          ) : (
            <>
              <Text style={[styles.countNumber, { color: Colors.ui.text }]}>
                {count}
              </Text>
              <Text
                style={[styles.countLabel, { color: Colors.ui.textSecondary }]}
              >
                {label}
              </Text>
            </>
          )}
        </View>
        {hasActive && (
          <Animated.View
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(200)}
          >
            <TouchableOpacity
              style={[
                styles.clearAllBubble,
                { backgroundColor: Colors.red.light },
              ]}
              onPress={clearAll}
              disabled={!hasActive}
              activeOpacity={hasActive ? 0.7 : 1}
            >
              <Text style={[styles.clearAllText, { color: Colors.red.medium }]}>
                Clear filters
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  countContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  countNumber: {
    fontSize: 18,
    fontWeight: "700",
  },
  countLabel: {
    fontSize: 13,
    fontWeight: "400",
  },
  clearAllBubble: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  clearAllText: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default BottomSheetHeader;
