import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import Colors from "shared/colors";

interface FormFieldLabelProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
  readOnly?: boolean;
}

const FormFieldLabel = ({
  label,
  required = false,
  children,
  style,
  readOnly,
}: FormFieldLabelProps) => {
  return (
    <View style={[styles.section, style]}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <View style={readOnly ? styles.readOnlyField : undefined}>
        {children}
      </View>
    </View>
  );
};

export default FormFieldLabel;

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 8,
    color: Colors.gray.darkest,
  },
  required: {
    color: Colors.red.notification,
    fontSize: 13,
    fontWeight: "500",
  },
  readOnlyField: {
    borderWidth: 1,
    borderColor: Colors.gray.light,
    borderRadius: 8,
    padding: 12,
    backgroundColor: Colors.gray.background,
  },
});
