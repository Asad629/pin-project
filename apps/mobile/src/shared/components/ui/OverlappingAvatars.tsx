import React, { ReactElement } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface OverlappingAvatarsProps {
  children: ReactElement[];
  size?: number;
  maxVisible?: number;
  overlap?: number;
  containerStyle?: ViewStyle;
}

const OverlappingAvatars = ({
  children,
  size = 24,
  maxVisible = 5,
  overlap = -8,
  containerStyle,
}: OverlappingAvatarsProps) => {
  const Colors = useThemeColors();
  const visibleChildren = children.slice(0, maxVisible);
  const remainingCount = children.length - maxVisible;
  const hasOverflow = remainingCount > 0;

  const overflowStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    marginLeft: overlap,
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {visibleChildren.map((child, index) => (
        <View
          key={index}
          style={[styles.avatarWrapper, index > 0 && { marginLeft: overlap }]}
        >
          {child}
        </View>
      ))}

      {hasOverflow && (
        <View
          style={[
            styles.overflowIndicator,
            {
              backgroundColor: Colors.ui.separator,
              borderColor: Colors.ui.card,
            },
            overflowStyle,
          ]}
        >
          <Text
            style={[
              styles.overflowText,
              { color: Colors.ui.textSecondary, fontSize: size * 0.3 },
            ]}
          >
            +{remainingCount}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrapper: {
    zIndex: 1,
  },
  overflowIndicator: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  overflowText: {
    fontWeight: "600",
    includeFontPadding: false,
  },
});

export default OverlappingAvatars;
