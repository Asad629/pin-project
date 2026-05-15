import React, { useMemo } from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InputFieldProps {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  style?: StyleProp<TextStyle>;
  errorMessage?: string | null;
  multiline?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}

const InputField = ({
  value,
  onChangeText,
  placeholder,
  autoFocus = false,
  style,
  errorMessage,
  multiline,
  onFocus,
  onBlur,
}: InputFieldProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View>
      <TextInput
        style={[
          dynamicStyles.input,
          style,
          errorMessage ? dynamicStyles.errorBorder : null,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoFocus={autoFocus}
        multiline={multiline}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      {errorMessage ? (
        <Text style={dynamicStyles.errorText}>{errorMessage}</Text>
      ) : null}
    </View>
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    input: {
      fontSize: 16,
      color: colors.gray.darkest,
    },
    errorBorder: {
      borderColor: colors.red.medium,
    },
    errorText: {
      marginTop: 0,
      color: colors.red.medium,
      fontSize: 12,
    },
  });

export default InputField;
