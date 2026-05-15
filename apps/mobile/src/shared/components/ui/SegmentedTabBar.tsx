import { memo, useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

export interface TabOption {
  label: string;
  value: string;
  badgeCount?: number;
}

interface SegmentedTabBarProps {
  options: TabOption[];
  value: string;
  onValueChange: (value: string) => void;
  showBadges?: boolean;
  showZeroBadges?: boolean;
  containerStyle?: object;
}

function SegmentedTabBarComponent({
  options,
  value,
  onValueChange,
  showBadges = false,
  showZeroBadges = false,
  containerStyle,
}: SegmentedTabBarProps) {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const tabWidth = tabBarWidth ? tabBarWidth / options.length : 0;
  const activeIndex = options.findIndex((opt) => opt.value === value);

  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (activeIndex >= 0 && tabWidth > 0) {
      indicatorX.value = withTiming(activeIndex * tabWidth, { duration: 180 });
    }
  }, [activeIndex, tabWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(100)}
      layout={Layout.duration(150)}
      style={[styles.tabBarContainer, containerStyle]}
    >
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: Colors.ui.separator,
            borderColor: Colors.ui.border,
          },
        ]}
        onLayout={(e) => setTabBarWidth(e.nativeEvent.layout.width)}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.tabIndicator,
            {
              width: tabWidth || undefined,
              backgroundColor: isDark ? "#FFFFFF" : "#000000",
              borderColor: isDark ? Colors.ui.border : "#000000",
              opacity: activeIndex >= 0 ? 1 : 0,
            },
            indicatorStyle,
          ]}
        />

        {options.map((option) => {
          const isActive = value === option.value;
          const badgeCount = showBadges ? option.badgeCount : undefined;

          return (
            <TouchableOpacity
              key={option.value}
              style={styles.tab}
              onPress={() => onValueChange(option.value)}
              activeOpacity={0.7}
            >
              <View style={styles.tabContent}>
                <Text
                  style={[
                    styles.tabText,
                    { color: Colors.ui.textSecondary },
                    isActive &&
                      (isDark
                        ? styles.tabTextActiveDark
                        : styles.tabTextActiveLight),
                  ]}
                >
                  {option.label}
                </Text>
                {badgeCount !== undefined &&
                  (showZeroBadges || badgeCount > 0) && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: isDark
                            ? "rgba(255, 255, 255, 0.14)"
                            : Colors.ui.border,
                        },
                        isActive &&
                          (isDark
                            ? styles.badgeActiveDark
                            : styles.badgeActiveLight),
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          {
                            color: isDark ? "#FFFFFF" : Colors.ui.textSecondary,
                          },
                          isActive &&
                            (isDark
                              ? styles.badgeTextActiveDark
                              : styles.badgeTextActiveLight),
                        ]}
                      >
                        {badgeCount > 99 ? "99+" : badgeCount}
                      </Text>
                    </View>
                  )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </Animated.View>
  );
}

const SegmentedTabBar = memo(SegmentedTabBarComponent);
SegmentedTabBar.displayName = "SegmentedTabBar";

const styles = StyleSheet.create({
  tabBarContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  tabBar: {
    flexDirection: "row",
    borderRadius: 10,
    height: 36,
    padding: 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tabIndicator: {
    position: "absolute",
    left: 2,
    top: 2,
    bottom: 2,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  tab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  tabContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "500",
  },
  tabTextActiveDark: {
    color: "#1E1F21",
  },
  tabTextActiveLight: {
    color: "#FFFFFF",
  },
  badge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 6,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeActiveDark: {
    backgroundColor: "rgba(0, 0, 0, 0.14)",
  },
  badgeActiveLight: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  badgeTextActiveDark: {
    color: "#1E1F21",
  },
  badgeTextActiveLight: {
    color: "#FFFFFF",
  },
});

export default SegmentedTabBar;
