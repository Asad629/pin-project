import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InputErrorsProps {
  errors: string[];
}

const InputErrors = ({ errors }: InputErrorsProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  if (!errors || errors.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {errors.map((error, index) => (
        <View key={`error-${index}`} style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={colors.red.medium} />
          <Text style={dynamicStyles.errorText}>{error}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2,
    paddingHorizontal: 4,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    errorText: {
      color: colors.red.medium,
      fontSize: 14,
      marginLeft: 6,
      flex: 1,
    },
  });

export default InputErrors;
