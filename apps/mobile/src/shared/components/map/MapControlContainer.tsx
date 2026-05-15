import { BlurView } from "expo-blur";
import React, { ReactNode } from "react";
import { StyleSheet, ViewStyle } from "react-native";
import Animated, { AnimatedStyle } from "react-native-reanimated";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

interface MapControlContainerProps {
  children?: ReactNode;
  buttons?: ReactNode[];
  style?: ViewStyle;
  positioning?: ViewStyle;
  animatedStyle?: AnimatedStyle<ViewStyle>;
  overflow?: boolean;
  showSeparators?: boolean;
  innerContainerStyle?: ViewStyle;
  transparent?: boolean;
}

const MapControlContainer = ({
  children,
  buttons,
  style,
  positioning,
  animatedStyle,
  overflow = false,
  showSeparators = true,
  innerContainerStyle = {},
  transparent = false,
}: MapControlContainerProps) => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();

  const renderContent = () => {
    if (buttons && buttons.length > 0) {
      return buttons.map((button, index) => (
        <React.Fragment key={index}>
          {button}
          {showSeparators && index < buttons.length - 1 && (
            <Animated.View
              style={[styles.separator, { backgroundColor: Colors.ui.border }]}
            />
          )}
        </React.Fragment>
      ));
    }
    return children;
  };

  if (transparent) {
    return (
      <Animated.View
        style={[styles.container, positioning, style, animatedStyle]}
      >
        <Animated.View
          style={[
            styles.innerContainer,
            innerContainerStyle,
            styles.overflow,
            styles.transparent,
          ]}
        >
          {renderContent()}
        </Animated.View>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[styles.container, positioning, style, animatedStyle]}
    >
      <BlurView
        intensity={80}
        tint={isDark ? "dark" : "light"}
        style={[
          styles.innerContainer,
          styles.blurContainer,
          {
            backgroundColor: isDark
              ? "rgba(30, 30, 30, 0.4)"
              : "rgba(255, 255, 255, 0.4)",
            borderColor: Colors.ui.border,
          },
          innerContainerStyle,
          overflow && styles.overflow,
        ]}
      >
        {renderContent()}
      </BlurView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    right: 12,
    zIndex: 2,
  },
  innerContainer: {
    width: 46,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  blurContainer: {
    overflow: "hidden",
  },
  overflow: {
    overflow: "hidden",
  },
  transparent: {
    backgroundColor: "transparent",
    borderWidth: 0,
  },
  separator: {
    height: 1,
    width: "100%",
  },
});

export default MapControlContainer;
