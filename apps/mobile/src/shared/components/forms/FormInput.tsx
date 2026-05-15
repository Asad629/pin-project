import { useMemo } from "react";
import { StyleSheet, TextInput, TextStyle } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FormInputProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  isFocused?: boolean;
  style?: TextStyle;
  multiline?: boolean;
  textAlignVertical?: "auto" | "top" | "bottom" | "center";
  numberOfLines?: number;
}

const FormInput = ({
  value,
  onChangeText,
  onFocus,
  onBlur,
  placeholder,
  isFocused,
  style,
  multiline,
  textAlignVertical,
  numberOfLines,
}: FormInputProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TextInput
      style={[
        styles.input,
        style,
        isFocused ? dynamicStyles.focusedInput : dynamicStyles.unfocusedInput,
      ]}
      value={value}
      onChangeText={onChangeText}
      onFocus={onFocus}
      onBlur={onBlur}
      placeholder={placeholder}
      placeholderTextColor={colors.gray.medium}
      multiline={multiline}
      textAlignVertical={textAlignVertical}
      numberOfLines={numberOfLines}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    fontSize: 18,
    color: "#000000",
    padding: 16,
    borderRadius: 10,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    focusedInput: {
      borderWidth: 1,
      borderColor: colors.blue.medium,
      backgroundColor: "#ffffff",
    },
    unfocusedInput: {
      borderWidth: 1,
      borderColor: colors.gray.light,
    },
  });

export default FormInput;
