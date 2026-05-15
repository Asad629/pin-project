import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InfoSectionProps {
  title: string;
  titleRight?: React.ReactNode;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
}

const InfoSection = ({
  title,
  titleRight,
  children,
  containerStyle,
}: InfoSectionProps) => {
  const Colors = useThemeColors();

  return (
    <>
      <View style={styles.titleContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          {title}
        </Text>
        {titleRight}
      </View>
      <View
        style={[
          styles.sectionContainer,
          { backgroundColor: Colors.ui.card },
          containerStyle,
        ]}
      >
        {children}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingRight: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  sectionContainer: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 30,
  },
});

export default InfoSection;
