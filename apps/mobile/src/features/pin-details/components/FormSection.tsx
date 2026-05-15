import type { FormField } from "@pin/contracts/entities";
import { useFormFields } from "hooks/pins";
import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import Spinner from "shared/components/ui/Spinner";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import FormConfigureModal from "./FormConfigureModal";

interface FormSectionProps {
  pinId: string;
  formFields: FormField[];
  readonly?: boolean;
  isRecurringPin?: boolean;
  isParentPin?: boolean;
  dueDateTime?: string | null;
  recurrenceId?: string | null;
}

const FormSection = ({
  pinId,
  formFields = [],
  readonly = false,
  isRecurringPin = false,
  isParentPin = false,
  dueDateTime,
  recurrenceId,
}: FormSectionProps) => {
  const Colors = useThemeColors();
  const [isConfigureModalVisible, setIsConfigureModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const { saveFormFieldValues, isSavingValues } = useFormFields(pinId);

  const hasFilledData = formFields.some((field) => field.value?.value);

  useEffect(() => {
    const initialValues: Record<string, string> = {};
    formFields.forEach((field) => {
      initialValues[field.id] = field.value?.value || "";
    });
    setFormValues(initialValues);
    setIsEditing(false);
  }, [formFields]);

  const handleSaveValues = async () => {
    const missingRequired = formFields.filter(
      (field) => field.required && !formValues[field.id]?.trim(),
    );

    if (missingRequired.length > 0) {
      toast.warning("Please fill in all required fields");
      return;
    }

    try {
      const values = formFields.map((field) => ({
        formFieldId: field.id,
        value: formValues[field.id]?.trim() || "",
      }));

      await saveFormFieldValues({ pinId, values });

      mixpanel.track(
        hasFilledData ? "Form Data Edited" : "Form Data Completed",
        {
          pinId,
          fieldCount: values.filter((v) => v.value).length,
        },
      );

      toast.success(hasFilledData ? "Form data updated" : "Form data saved");
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save form values:", error);
      toast.error("Failed to save form data");
    }
  };

  const allRequiredFilled = formFields
    .filter((field) => field.required)
    .every((field) => formValues[field.id]?.trim());

  const hasAnyValue = Object.values(formValues).some((v) => v?.trim());

  const canSubmit = allRequiredFilled && (hasAnyValue || hasFilledData);

  if (formFields.length === 0 && readonly) {
    return null;
  }

  const getActionButton = () => {
    if (readonly || formFields.length === 0) return null;

    if (hasFilledData && !isEditing) {
      return (
        <TouchableOpacity onPress={() => setIsEditing(true)}>
          <Text style={[styles.editText, { color: Colors.blue.medium }]}>
            Edit
          </Text>
        </TouchableOpacity>
      );
    }

    if (isEditing || !hasFilledData) {
      return (
        <TouchableOpacity
          onPress={handleSaveValues}
          disabled={isSavingValues || !canSubmit}
        >
          {isSavingValues ? (
            <Spinner size="small" color={Colors.blue.medium} noContainer />
          ) : (
            <Text
              style={[
                styles.doneText,
                { color: Colors.blue.medium },
                !canSubmit && { color: Colors.ui.textMuted },
              ]}
            >
              Done
            </Text>
          )}
        </TouchableOpacity>
      );
    }

    return null;
  };

  const renderContent = () => {
    if (formFields.length === 0) {
      return (
        <View style={styles.emptyStateContainer}>
          <Text style={[styles.emptyStateText, { color: Colors.ui.textMuted }]}>
            No form configured for this pin
          </Text>
          {!readonly && (
            <TouchableOpacity
              onPress={() => setIsConfigureModalVisible(true)}
              style={[
                styles.addFormButton,
                { backgroundColor: Colors.blue.medium },
              ]}
            >
              <Text style={styles.addFormButtonText}>Add Form</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }

    if (hasFilledData && !isEditing) {
      return (
        <View style={styles.fieldsList}>
          {formFields.map((field) => (
            <View
              key={field.id}
              style={[
                styles.completedFieldCard,
                { backgroundColor: Colors.ui.separator },
              ]}
            >
              <Text
                style={[
                  styles.completedFieldLabel,
                  { color: Colors.ui.textMuted },
                ]}
              >
                {field.name}
              </Text>
              <Text
                style={[
                  styles.completedFieldValue,
                  { color: Colors.ui.text },
                  !field.value?.value && {
                    color: Colors.ui.textMuted,
                    fontStyle: "italic",
                  },
                ]}
              >
                {field.value?.value || "Not Provided"}
              </Text>
            </View>
          ))}
          {!readonly && (
            <TouchableOpacity
              onPress={() => setIsConfigureModalVisible(true)}
              style={styles.configureLink}
            >
              <Text
                style={[
                  styles.configureLinkText,
                  { color: Colors.blue.medium },
                ]}
              >
                Configure form fields
              </Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }

    return (
      <View style={styles.fieldsList}>
        {formFields.map((field) => (
          <View key={field.id} style={styles.inputFieldContainer}>
            <View style={styles.fieldLabelRow}>
              <Text
                style={[styles.fieldLabel, { color: Colors.ui.textSecondary }]}
              >
                {field.name}
              </Text>
              {field.required && (
                <Text
                  style={[
                    styles.requiredAsterisk,
                    { color: Colors.red.medium },
                  ]}
                >
                  *
                </Text>
              )}
            </View>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                  color: Colors.ui.text,
                },
              ]}
              value={formValues[field.id] || ""}
              onChangeText={(text) =>
                setFormValues((prev) => ({ ...prev, [field.id]: text }))
              }
              placeholder="Enter value..."
              placeholderTextColor={Colors.ui.textMuted}
              editable={!isSavingValues}
              returnKeyType="done"
            />
          </View>
        ))}
        {!readonly && (
          <TouchableOpacity
            onPress={() => setIsConfigureModalVisible(true)}
            style={styles.configureLink}
          >
            <Text
              style={[styles.configureLinkText, { color: Colors.blue.medium }]}
            >
              Configure form fields
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <>
      <CollapsibleSection
        title="Form"
        titleStyle={{ color: Colors.ui.textSecondary, fontWeight: "400" }}
        count={formFields.length > 0 ? formFields.length : undefined}
        actionButton={getActionButton()}
        defaultCollapsed={formFields.length === 0}
      >
        <View style={styles.container}>{renderContent()}</View>
      </CollapsibleSection>

      <FormConfigureModal
        visible={isConfigureModalVisible}
        onClose={() => setIsConfigureModalVisible(false)}
        pinId={pinId}
        initialFields={formFields}
        isRecurringPin={isRecurringPin}
        isParentPin={isParentPin}
        dueDateTime={dueDateTime}
        recurrenceId={recurrenceId}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 0,
  },
  emptyStateContainer: {
    alignItems: "center",
    paddingVertical: 16,
    gap: 12,
  },
  emptyStateText: {
    fontSize: 14,
  },
  addFormButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addFormButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  editText: {
    fontWeight: "500",
    fontSize: 14,
  },
  doneText: {
    fontWeight: "600",
    fontSize: 14,
  },
  fieldsList: {
    gap: 12,
  },
  inputFieldContainer: {
    gap: 6,
  },
  fieldLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  requiredAsterisk: {
    fontSize: 14,
    fontWeight: "600",
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  completedFieldCard: {
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  completedFieldLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  completedFieldValue: {
    fontSize: 14,
    lineHeight: 20,
  },
  configureLink: {
    marginTop: 4,
    alignSelf: "flex-start",
  },
  configureLinkText: {
    fontSize: 13,
  },
});

export default FormSection;
