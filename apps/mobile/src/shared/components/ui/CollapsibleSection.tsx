import * as Haptics from "expo-haptics";
import React, { ReactNode, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useThemeColors } from "src/hooks/useThemeColors";

import { Feather } from "@expo/vector-icons";

interface CollapsibleSectionProps {
  title: string;
  children: ReactNode;
  defaultCollapsed?: boolean;
  titleStyle?: TextStyle;
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  count?: number | string;
  onToggle?: (isCollapsed: boolean) => void;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  actionButton?: ReactNode;
  titleIcon?: ReactNode;
}

const CollapsibleSection = ({
  title,
  children,
  defaultCollapsed = false,
  titleStyle,
  containerStyle,
  headerStyle,
  count,
  onToggle,
  backgroundColor,
  borderColor,
  borderWidth,
  actionButton,
  titleIcon,
}: CollapsibleSectionProps) => {
  const Colors = useThemeColors();
  const resolvedBg = backgroundColor ?? Colors.ui.card;
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const collapseAnimation = useSharedValue(defaultCollapsed ? 0 : 1);
  const chevronRotation = useSharedValue(defaultCollapsed ? 1 : 0);

  const toggleCollapse = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const newCollapsedState = !isCollapsed;
    setIsCollapsed(newCollapsedState);

    collapseAnimation.value = withTiming(newCollapsedState ? 0 : 1, {
      duration: 300,
    });
    chevronRotation.value = withTiming(newCollapsedState ? 1 : 0, {
      duration: 300,
    });

    onToggle?.(newCollapsedState);
  };

  const animatedContentStyle = useAnimatedStyle(() => {
    return {
      maxHeight: interpolate(collapseAnimation.value, [0, 1], [0, 10000]),
      opacity: interpolate(collapseAnimation.value, [0, 1], [0, 1]),
      overflow: "hidden",
    };
  });

  const animatedHeaderStyle = useAnimatedStyle(() => {
    return {
      marginBottom: interpolate(collapseAnimation.value, [0, 1], [0, 10]),
    };
  });

  const animatedChevronStyle = useAnimatedStyle(() => {
    const rotation = interpolate(chevronRotation.value, [0, 1], [0, -90]);
    return {
      transform: [{ rotate: `${rotation}deg` }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.container,
        containerStyle,
        { backgroundColor: resolvedBg, borderColor, borderWidth },
      ]}
    >
      <Animated.View style={[headerStyle, animatedHeaderStyle]}>
        <View style={styles.headerRow}>
          <Pressable onPress={toggleCollapse} style={styles.titleSection}>
            <View style={styles.titleContainer}>
              {titleIcon}
              <Text
                style={[styles.title, { color: Colors.ui.text }, titleStyle]}
              >
                {title}
              </Text>
              {count !== undefined && (
                <View
                  style={[
                    styles.countBadge,
                    { backgroundColor: Colors.ui.separator },
                  ]}
                >
                  <Text
                    style={[
                      styles.countBadgeText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              )}
            </View>
          </Pressable>

          {actionButton && (
            <View style={styles.actionButtonContainer}>{actionButton}</View>
          )}

          <Pressable onPress={toggleCollapse}>
            <Animated.View style={animatedChevronStyle}>
              <Feather
                name="chevron-down"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </Animated.View>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View style={animatedContentStyle}>{children}</Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleSection: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  actionButtonContainer: {
    marginLeft: 8,
    marginRight: 8,
  },
});

export default CollapsibleSection;
