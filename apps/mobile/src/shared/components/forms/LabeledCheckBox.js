import Checkbox from "expo-checkbox";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const LabeledCheckBox = ({ label, isChecked, setChecked }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Checkbox
        style={styles.checkbox}
        value={isChecked}
        onValueChange={setChecked}
        color={isChecked ? colors.blue.medium : undefined}
      />

      <Text>{label}</Text>
    </View>
  );
};

export default LabeledCheckBox;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    marginVertical: 11,
  },
  checkbox: {
    marginRight: 8,
  },
});
