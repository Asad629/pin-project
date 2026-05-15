import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const SlidingToggleBase = ({
  options = [],
  selectedValue,
  onValueChange,
  renderLabel,
  style,
  verticalPadding = 4,
}) => {
  const Colors = useThemeColors();
  const selectedIndex = options.findIndex((opt) => opt.value === selectedValue);
  const slideAnim = useRef(
    new Animated.Value(selectedIndex >= 0 ? selectedIndex : 0),
  ).current;
  const [sliderWidth, setSliderWidth] = useState(0);

  useEffect(() => {
    if (selectedIndex >= 0) {
      Animated.spring(slideAnim, {
        toValue: selectedIndex,
        useNativeDriver: false,
        tension: 50,
        friction: 12,
      }).start();
    }
  }, [selectedIndex]);

  const handleSliderLayout = (e) => setSliderWidth(e.nativeEvent.layout.width);

  const slideTranslateX = slideAnim.interpolate({
    inputRange: options.length < 2 ? [0, 1] : options.map((_, i) => i),
    outputRange:
      options.length < 2 ? [0, 0] : options.map((_, i) => i * sliderWidth),
  });

  return (
    <View
      style={[styles.container, { backgroundColor: Colors.ui.border }, style]}
    >
      <View style={styles.sliderContainer}>
        <Animated.View
          style={[
            styles.slider,
            {
              backgroundColor: Colors.ui.card,
              width: `${100 / options.length}%`,
              transform: [{ translateX: slideTranslateX }],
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
            style={[styles.option, { paddingVertical: verticalPadding }]}
            onPress={() => onValueChange(option.value)}
            activeOpacity={0.7}
          >
            {renderLabel(option, active)}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 4,
    position: "relative",
  },
  sliderContainer: {
    position: "absolute",
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
  },
  slider: {
    height: "100%",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  option: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default SlidingToggleBase;
