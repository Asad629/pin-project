import React, { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SectionContainerProps {
  children: ReactNode;
  style?: ViewStyle;
}

const SectionContainer = ({ children, style }: SectionContainerProps) => {
  const Colors = useThemeColors();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: Colors.ui.separator },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export default SectionContainer;

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    paddingHorizontal: 16,
  },
});
