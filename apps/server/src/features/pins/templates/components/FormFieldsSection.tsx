import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type { PinWithDetails } from "../types";
import { C, s } from "./styles";

type FormField = PinWithDetails["formFields"][number];

interface FormFieldsSectionProps {
  fields: FormField[];
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: "50%",
    marginBottom: 10,
  },
  fieldValue: {
    fontSize: 10,
    color: C.gray.darkest,
    lineHeight: 1.4,
  },
});

export function FormFieldsSection({ fields }: FormFieldsSectionProps) {
  if (fields.length === 0) return null;

  return (
    <View>
      <Text style={s.sectionTitle}>Form Fields</Text>
      <View style={styles.grid}>
        {fields.map((field) => (
          <View key={field.id} style={styles.cell}>
            <Text style={s.label}>{field.name}</Text>
            <Text style={styles.fieldValue}>{field.value?.value ?? "-"}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
