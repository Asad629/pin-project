import { BlurView } from "expo-blur";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useIsDarkMode } from "src/hooks/useThemeColors";

const DEFAULT_MAX_VISIBLE = 6;

const VerticalSlidingToggleBase = ({
  options = [],
  selectedValue,
  onValueChange,
  renderLabel,
  style,
  horizontalPadding = 4,
  verticalPadding = 10,
  maxVisibleOptions = DEFAULT_MAX_VISIBLE,
}) => {
  const isDark = useIsDarkMode();
  const selectedIndex = options.findIndex((opt) => opt.value === selectedValue);
  const slideAnim = useRef(
    new Animated.Value(selectedIndex >= 0 ? selectedIndex : 0),
  ).current;
  const [sliderHeight, setSliderHeight] = useState(0);
  const scrollViewRef = useRef(null);
  const needsScroll = options.length > maxVisibleOptions;

  useEffect(() => {
    if (selectedIndex >= 0) {
      Animated.spring(slideAnim, {
        toValue: selectedIndex,
        useNativeDriver: false,
        tension: 50,
        friction: 12,
      }).start();
    }
  }, [selectedIndex, slideAnim]);

  useEffect(() => {
    if (
      needsScroll &&
      selectedIndex >= 0 &&
      sliderHeight > 0 &&
      scrollViewRef.current
    ) {
      const targetY = Math.max(
        0,
        (selectedIndex - Math.floor(maxVisibleOptions / 2)) * sliderHeight,
      );
      scrollViewRef.current.scrollTo({ y: targetY, animated: true });
    }
  }, [selectedIndex, sliderHeight, needsScroll, maxVisibleOptions]);

  useEffect(() => {
    return () => {
      slideAnim.removeAllListeners();
      slideAnim.stopAnimation();
    };
  }, [slideAnim]);

  const handleSliderLayout = (e) =>
    setSliderHeight(e.nativeEvent.layout.height);

  const slideTranslateY = useMemo(() => {
    if (sliderHeight === 0) return new Animated.Value(0);

    return slideAnim.interpolate({
      inputRange: options.length >= 2 ? options.map((_, i) => i) : [0, 1],
      outputRange:
        options.length >= 2
          ? options.map((_, i) => i * sliderHeight)
          : [0, sliderHeight],
    });
  }, [slideAnim, options.length, sliderHeight]);

  if (options.length === 0) {
    return null;
  }

  const maxHeight =
    needsScroll && sliderHeight > 0
      ? sliderHeight * maxVisibleOptions + 8
      : undefined;

  const content = (
    <View style={styles.contentWrapper}>
      <View style={styles.sliderContainer}>
        <Animated.View
          style={[
            styles.slider,
            {
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.15)" : "white",
              height: `${100 / options.length}%`,
              transform: [{ translateY: slideTranslateY }],
            },
          ]}
          onLayout={handleSliderLayout}
        />
      </View>

      {options.map((option) => {
        const active = option.value === selectedValue;
        return (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.option,
              {
                paddingHorizontal: horizontalPadding,
                paddingVertical: verticalPadding,
              },
            ]}
            onPress={() => onValueChange(option.value)}
            activeOpacity={0.7}
          >
            {renderLabel(option, active)}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <BlurView
      intensity={80}
      tint={isDark ? "dark" : "light"}
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? "rgba(30, 30, 30, 0.4)"
            : "rgba(255, 255, 255, 0.4)",
        },
        maxHeight != null && { maxHeight },
        style,
      ]}
    >
      {needsScroll ? (
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          bounces={false}
          nestedScrollEnabled
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </BlurView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "column",
    borderRadius: 10,
    padding: 4,
    position: "relative",
    overflow: "hidden",
  },
  contentWrapper: {
    position: "relative",
  },
  sliderContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  slider: {
    width: "100%",
    borderRadius: 8,
  },
  option: {
    alignItems: "center",
    justifyContent: "center",
  },
});

export default VerticalSlidingToggleBase;
