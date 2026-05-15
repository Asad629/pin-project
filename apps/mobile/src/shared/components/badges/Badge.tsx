import React, { ReactNode } from "react";
import { StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface BadgeProps {
  text: string;
  backgroundColor?: string;
  textColor?: string;
  showBorder?: boolean;
  borderColor?: string;
  borderWidth?: number;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: ReactNode;
}

const Badge = ({
  text,
  backgroundColor,
  textColor,
  showBorder = false,
  borderColor,
  borderWidth = 1,
  style,
  textStyle,
  icon,
}: BadgeProps) => {
  const Colors = useThemeColors();

  const resolvedBackgroundColor = backgroundColor ?? Colors.gray.light;
  const resolvedTextColor = textColor ?? Colors.gray.dark;
  const resolvedBorderColor = borderColor ?? Colors.gray.light;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: resolvedBackgroundColor },
        showBorder && {
          borderWidth,
          borderColor: resolvedBorderColor,
        },
        icon && styles.badgeWithIcon,
        style,
      ]}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.text, { color: resolvedTextColor }, textStyle]}>
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeWithIcon: {
    flexDirection: "row",
    gap: 4,
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 12,
    fontWeight: "500",
  },
});

export default Badge;
