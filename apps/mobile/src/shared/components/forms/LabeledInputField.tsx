import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { TextInput, TextInputProps } from "react-native-paper";
import { useThemeColors } from "src/hooks/useThemeColors";

type LabeledInputFieldProps = Omit<TextInputProps, "mode" | "onChangeText"> & {
  label: string;
  secureText?: boolean;
  alert?: boolean;
  onChangeText?: (value: string) => void;
};

const LabeledInputField = ({
  label,
  secureText,
  alert,
  onChangeText,
  onFocus,
  onBlur,
  ...props
}: LabeledInputFieldProps) => {
  const colors = useThemeColors();
  const [showPassword, setShowPassword] = useState(true);
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <TextInput
      {...props}
      mode="outlined"
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChangeText={onChangeText}
      secureTextEntry={secureText ? showPassword : false}
      label={
        <Text style={!isFocused && { color: colors.gray.medium }}>{label}</Text>
      }
      contentStyle={styles.contentStyle}
      outlineStyle={styles.outlineStyle}
      style={styles.style}
      activeOutlineColor={colors.blue.medium}
      outlineColor={alert ? "red" : colors.gray.light}
      placeholderTextColor={colors.gray.medium}
      right={
        secureText && (
          <TextInput.Icon
            icon="eye-off-outline"
            size={22}
            color={colors.gray.medium}
            onPress={() => setShowPassword((prev) => !prev)}
          />
        )
      }
    />
  );
};

const styles = StyleSheet.create({
  style: {
    width: "100%",
    borderRadius: 8,
    minHeight: 56,
  },
  outlineStyle: {
    borderWidth: 2,
    borderRadius: 8,
  },
  contentStyle: {
    paddingVertical: 0,
  },
});

export default LabeledInputField;
