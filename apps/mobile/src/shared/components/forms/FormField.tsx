import React, { useMemo } from "react";
import { StyleSheet, Text, TextInputProps, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { validateEmail, validatePhone } from "shared/utils";
import { useThemeColors } from "src/hooks/useThemeColors";
import LabeledInputField from "./LabeledInputField";

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  error?: string;
  type?: "text" | "email" | "phone" | "textarea";
  validate?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
}

export default function FormField({
  label,
  value,
  onChange,
  required = false,
  placeholder,
  error,
  type = "text",
  validate = false,
  multiline = false,
  numberOfLines,
}: FormFieldProps) {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [validationError, setValidationError] = React.useState<string>("");

  const handleBlur = () => {
    if (!validate || !value.trim()) {
      setValidationError("");
      return;
    }

    if (type === "email" && !validateEmail(value)) {
      setValidationError("Please enter a valid email address");
    } else if (type === "phone" && !validatePhone(value)) {
      setValidationError("Please enter a valid phone number");
    } else {
      setValidationError("");
    }
  };

  const handleChange = (newValue: string) => {
    if (validationError) {
      setValidationError("");
    }
    onChange(newValue);
  };

  const getKeyboardType = (): TextInputProps["keyboardType"] => {
    switch (type) {
      case "email":
        return "email-address";
      case "phone":
        return "phone-pad";
      default:
        return "default";
    }
  };

  const getAutoCapitalize = (): TextInputProps["autoCapitalize"] => {
    return type === "email" ? "none" : "sentences";
  };

  const displayError = error || validationError;
  const labelText = required ? `${label} *` : label;

  return (
    <View style={styles.container}>
      <LabeledInputField
        label={labelText}
        value={value}
        onChangeText={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        alert={!!displayError}
        keyboardType={getKeyboardType()}
        autoCapitalize={getAutoCapitalize()}
        multiline={multiline}
        numberOfLines={numberOfLines}
      />
      {displayError && (
        <Text style={dynamicStyles.errorText}>{displayError}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    errorText: {
      color: colors.red.medium,
      fontSize: 12,
      marginTop: 4,
    },
  });
