import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const MeBadge = () => {
  const Colors = useThemeColors();
  return (
    <View style={[styles.meBadge, { backgroundColor: Colors.iconBg.blue }]}>
      <Text style={[styles.meText, { color: Colors.blue.medium }]}>Me</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  meBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  meText: {
    fontSize: 10,
    fontWeight: "600",
  },
});

export default MeBadge;
