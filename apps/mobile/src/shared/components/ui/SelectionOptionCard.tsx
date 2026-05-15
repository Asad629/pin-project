import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import Checkbox from "./Checkbox";

interface SelectionOptionCardProps {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  children?: React.ReactNode;
  disabled?: boolean;
  selectedColor?: string;
  selectedBackgroundColor?: string;
  style?: ViewStyle;
}

export default function SelectionOptionCard({
  title,
  description,
  selected,
  onPress,
  children,
  disabled = false,
  selectedColor,
  selectedBackgroundColor,
  style,
}: SelectionOptionCardProps) {
  const Colors = useThemeColors();
  const accentColor = selectedColor || Colors.blue.medium;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor:
            selected && selectedBackgroundColor
              ? selectedBackgroundColor
              : Colors.ui.card,
          borderColor: selected ? accentColor : Colors.ui.border,
        },
        disabled && styles.cardDisabled,
        style,
      ]}
    >
      <TouchableOpacity
        style={styles.header}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.75}
      >
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              { color: Colors.ui.text },
              disabled && { color: Colors.ui.textSecondary },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[styles.description, { color: Colors.ui.textSecondary }]}
          >
            {description}
          </Text>
        </View>
        <Checkbox
          checked={selected}
          size={22}
          checkedColor={accentColor}
          uncheckedBorderColor={Colors.ui.border}
          checkColor="#FFFFFF"
          checkSize={14}
        />
      </TouchableOpacity>

      {children ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  cardDisabled: {
    opacity: 0.5,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
