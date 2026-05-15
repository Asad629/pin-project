import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FormFieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
  readOnly?: boolean;
  error?: string;
}

export const FormField = ({
  label,
  required = false,
  children,
  style,
  readOnly,
  error,
}: FormFieldProps) => {
  const Colors = useThemeColors();
  return (
    <View style={[styles.section, style]}>
      <Text style={[styles.label, { color: Colors.ui.text }]}>
        {label}
        {required && (
          <Text style={[styles.required, { color: Colors.red.medium }]}>
            {" "}
            *
          </Text>
        )}
      </Text>
      <View
        style={
          readOnly
            ? [
                styles.readOnlyField,
                {
                  borderColor: Colors.ui.border,
                  backgroundColor: Colors.ui.separator,
                },
              ]
            : undefined
        }
      >
        {children}
      </View>
      {error && (
        <Text style={[styles.errorText, { color: Colors.red.medium }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 8,
  },
  required: {
    fontSize: 13,
    fontWeight: "500",
  },
  readOnlyField: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
});
