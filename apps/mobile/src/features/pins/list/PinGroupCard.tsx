import { Feather } from "@expo/vector-icons";
import type { PinPreviewItem } from "@pin/contracts/entities";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { shortTimeAgo } from "shared/utils/dateUtils";
import { useThemeColors } from "src/hooks/useThemeColors";

interface PinGroupCardProps {
  title: string;
  description?: string;
  pinCount?: number;
  previewPins?: PinPreviewItem[];
  onPress: () => void;
  showChevron?: boolean;
  disabled?: boolean;
  disabledReason?: string;
}

const PinGroupCard = memo(function PinGroupCard({
  title,
  description,
  pinCount = 0,
  previewPins,
  onPress,
  showChevron = true,
  disabled = false,
  disabledReason,
}: PinGroupCardProps) {
  const Colors = useThemeColors();
  const hasPreviewPins = previewPins && previewPins.length > 0;
  const remainingCount = pinCount - (previewPins?.length ?? 0);

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={[
        styles.card,
        { backgroundColor: Colors.ui.card },
        disabled && styles.cardDisabled,
      ]}
    >
      <View style={styles.headerRow}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: Colors.iconBg.blue },
            disabled && { backgroundColor: Colors.iconBg.gray },
          ]}
        >
          <Feather
            name="layers"
            size={16}
            color={disabled ? Colors.ui.textSecondary : Colors.blue.medium}
          />
        </View>
        <View style={styles.headerContent}>
          <View style={styles.textContent}>
            <Text
              style={[
                styles.title,
                { color: Colors.ui.text },
                disabled && { color: Colors.ui.textSecondary },
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {description && !disabled && (
              <Text
                style={[styles.description, { color: Colors.ui.textSecondary }]}
                numberOfLines={1}
              >
                {description}
              </Text>
            )}
            {disabled && disabledReason && (
              <Text
                style={[
                  styles.disabledReason,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {disabledReason}
              </Text>
            )}
          </View>
          <View style={styles.countBadgeContainer}>
            <Text
              style={[
                styles.countBadge,
                {
                  color: Colors.blue.medium,
                  backgroundColor: Colors.iconBg.blue,
                },
              ]}
            >
              {pinCount}
            </Text>
          </View>
        </View>
        {showChevron && (
          <Feather
            name="chevron-right"
            size={20}
            color={Colors.ui.textSecondary}
          />
        )}
      </View>

      {hasPreviewPins && !disabled && (
        <View
          style={[
            styles.previewSection,
            { borderTopColor: Colors.ui.separator },
          ]}
        >
          {previewPins.map((pin) => (
            <View key={pin.id} style={styles.previewItem}>
              <View
                style={[
                  styles.previewDot,
                  { backgroundColor: Colors.ui.textSecondary },
                ]}
              />
              <Text
                style={[styles.previewTitle, { color: Colors.ui.textMuted }]}
                numberOfLines={1}
              >
                {pin.title}
              </Text>
              <Text
                style={[styles.previewTime, { color: Colors.ui.textSecondary }]}
              >
                {shortTimeAgo(pin.createdAt)}
              </Text>
            </View>
          ))}
          {remainingCount > 0 && (
            <Text style={[styles.moreText, { color: Colors.ui.textSecondary }]}>
              +{remainingCount} more
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
});

export default PinGroupCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
  },
  cardDisabled: {
    opacity: 0.6,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  textContent: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  countBadgeContainer: {
    justifyContent: "center",
    alignItems: "flex-start",
  },
  countBadge: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  description: {
    fontSize: 13,
    marginTop: 2,
  },
  disabledReason: {
    fontSize: 12,
    marginTop: 2,
  },
  previewSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  previewItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  previewDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  previewTitle: {
    flex: 1,
    fontSize: 13,
  },
  previewTime: {
    fontSize: 12,
  },
  moreText: {
    fontSize: 12,
    marginLeft: 12,
  },
});
