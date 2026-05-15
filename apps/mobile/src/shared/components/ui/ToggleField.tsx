import * as Haptics from "expo-haptics";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Switch } from "react-native-paper";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ToggleFieldProps {
  label: string;
  enabled: boolean;
  onToggle: (value: boolean) => void;
  children: ReactNode;
  icon?: ReactNode;
}

const ToggleField = ({
  label,
  enabled,
  onToggle,
  children,
  icon,
}: ToggleFieldProps) => {
  const Colors = useThemeColors();
  const expandAnimation = useSharedValue(enabled ? 1 : 0);

  useEffect(() => {
    expandAnimation.value = withTiming(enabled ? 1 : 0, { duration: 300 });
  }, [enabled, expandAnimation]);

  const handleToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    expandAnimation.value = withTiming(value ? 1 : 0, { duration: 300 });
    onToggle(value);
  };

  const animatedContentStyle = useAnimatedStyle(() => ({
    maxHeight: interpolate(expandAnimation.value, [0, 1], [0, 10000]),
    opacity: interpolate(expandAnimation.value, [0, 1], [0, 1]),
    overflow: "hidden" as const,
  }));

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.card }]}>
      <View style={styles.header}>
        <View style={styles.labelRow}>
          {icon}
          <Text style={[styles.label, { color: Colors.ui.text }]}>{label}</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={handleToggle}
          color={Colors.blue.medium}
        />
      </View>
      <Animated.View style={animatedContentStyle}>{children}</Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default ToggleField;
