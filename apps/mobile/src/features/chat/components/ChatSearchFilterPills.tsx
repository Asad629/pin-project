import { Feather } from "@expo/vector-icons";
import { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { AttachmentFilterType } from "../types";

interface FilterPill {
  key: AttachmentFilterType;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}

const PILLS: FilterPill[] = [
  { key: "photos", label: "Photos", icon: "image" },
  { key: "videos", label: "Videos", icon: "film" },
  { key: "documents", label: "Documents", icon: "file-text" },
];

interface ChatSearchFilterPillsProps {
  selected: AttachmentFilterType | null;
  onSelect: (filter: AttachmentFilterType | null) => void;
}

const ChatSearchFilterPills = memo(function ChatSearchFilterPills({
  selected,
  onSelect,
}: ChatSearchFilterPillsProps) {
  const themeColors = useThemeColors();
  const selectedBackgroundColor = themeColors.gray.darkest;
  const selectedTextColor = themeColors.ui.background;
  return (
    <View style={styles.container}>
      {PILLS.map(({ key, label, icon }) => {
        const isSelected = selected === key;
        return (
          <TouchableOpacity
            key={key}
            onPress={() => onSelect(isSelected ? null : key)}
            style={[
              styles.pill,
              {
                backgroundColor: isSelected
                  ? selectedBackgroundColor
                  : themeColors.ui.separator,
              },
            ]}
            activeOpacity={0.7}
          >
            <Feather
              name={icon}
              size={14}
              color={
                isSelected ? selectedTextColor : themeColors.ui.textSecondary
              }
            />
            <Text
              style={[
                styles.pillText,
                {
                  color: isSelected
                    ? selectedTextColor
                    : themeColors.ui.textSecondary,
                },
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingTop: 10,
    gap: 8,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
  },
});

export default ChatSearchFilterPills;
