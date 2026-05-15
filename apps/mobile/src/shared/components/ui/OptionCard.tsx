import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import {
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import Checkbox from "./Checkbox";

interface OptionCardProps {
  icon: string;
  iconLibrary?: "feather" | "material-community";
  iconColor: string;
  iconBackgroundColor: string;
  title: string;
  description: string;
  onPress?: () => void;
  variant?: "navigation" | "selection";
  selected?: boolean;
  disabled?: boolean;
  accessory?: "chevron" | "checkbox" | "none";
  style?: ViewStyle;
  titleStyle?: TextStyle;
  descriptionStyle?: TextStyle;
  descriptionNumberOfLines?: number;
}

export default function OptionCard({
  icon,
  iconLibrary = "feather",
  iconColor,
  iconBackgroundColor,
  title,
  description,
  onPress,
  variant = "navigation",
  selected = false,
  disabled = false,
  accessory = variant === "navigation" ? "chevron" : "checkbox",
  style,
  titleStyle,
  descriptionStyle,
  descriptionNumberOfLines = 0,
}: OptionCardProps) {
  const ThemeColors = useThemeColors();
  const isSelectionVariant = variant === "selection";
  const showCheckbox = accessory === "checkbox";
  const showChevron = accessory === "chevron";

  const cardStyle = [
    styles.optionCard,
    { backgroundColor: ThemeColors.ui.card },
    isSelectionVariant &&
      selected && {
        borderWidth: 1,
        borderColor: ThemeColors.blue.medium,
      },
    disabled && styles.disabledCard,
    style,
  ];

  return (
    <TouchableOpacity
      style={cardStyle}
      onPress={disabled ? undefined : onPress}
      activeOpacity={disabled ? 0.3 : 0.7}
    >
      <View style={styles.optionHeader}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: iconBackgroundColor },
          ]}
        >
          {iconLibrary === "material-community" ? (
            <MaterialCommunityIcons
              name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
              size={20}
              color={disabled ? ThemeColors.ui.textSecondary : iconColor}
            />
          ) : (
            <Feather
              name={icon as keyof typeof Feather.glyphMap}
              size={20}
              color={disabled ? ThemeColors.ui.textSecondary : iconColor}
            />
          )}
        </View>

        <View style={styles.optionTextContainer}>
          <Text
            style={[
              styles.optionTitle,
              { color: ThemeColors.ui.text },
              disabled && { color: ThemeColors.ui.textSecondary },
              titleStyle,
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              styles.optionDescription,
              { color: ThemeColors.ui.textSecondary },
              descriptionStyle,
            ]}
            numberOfLines={descriptionNumberOfLines}
          >
            {description}
          </Text>
        </View>

        {showCheckbox && (
          <View style={styles.checkboxContainer}>
            <Checkbox
              checked={selected}
              checkedColor={ThemeColors.blue.medium}
            />
          </View>
        )}

        {showChevron && !disabled && (
          <Feather
            name="chevron-right"
            size={20}
            color={ThemeColors.ui.textSecondary}
            style={{ alignSelf: "center" }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  optionCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "transparent",
  },
  disabledCard: {
    opacity: 0.6,
  },
  optionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    alignSelf: "center",
  },
  optionTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  checkboxContainer: {
    marginTop: 2,
    alignSelf: "center",
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
  },
});
