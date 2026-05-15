import { Feather } from "@expo/vector-icons";
import type { FormField } from "@pin/contracts/entities";
import { useSeriesDetails } from "hooks";
import { useFormFields } from "hooks/pins";
import React, { useEffect, useRef, useState } from "react";
import {
  InputAccessoryView,
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { UpdateScope } from "shared/components/modals";
import {
  RecurringScopeModal,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import Checkbox from "shared/components/ui/Checkbox";
import Spinner from "shared/components/ui/Spinner";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

interface LocalFormField {
  id?: string;
  name: string;
  required: boolean;
  position: number;
}

interface FormConfigureModalProps {
  visible: boolean;
  onClose: () => void;
  pinId: string;
  initialFields: FormField[];
  isRecurringPin?: boolean;
  isParentPin?: boolean;
  dueDateTime?: string | null;
  recurrenceId?: string | null;
}

const INPUT_ACCESSORY_ID = "formFieldInputAccessory";

const FormConfigureModal = ({
  visible,
  onClose,
  pinId,
  initialFields,
  isRecurringPin = false,
  isParentPin = false,
  dueDateTime,
  recurrenceId,
}: FormConfigureModalProps) => {
  const Colors = useThemeColors();
  const [fields, setFields] = useState<LocalFormField[]>([]);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const { batchUpdateFormFields, isBatchUpdating } = useFormFields(pinId);
  const { updateTemplate } = useSeriesDetails(recurrenceId ?? "");
  const insets = useSafeAreaInsets();
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const scrollViewRef = useRef<KeyboardAwareScrollViewRef>(null);

  useEffect(() => {
    if (visible) {
      const initialFieldsData =
        initialFields.length > 0
          ? initialFields.map((f) => ({
              id: f.id,
              name: f.name,
              required: f.required,
              position: f.position,
            }))
          : [{ name: "", required: false, position: 0 }];

      setFields(initialFieldsData);
      inputRefs.current = initialFieldsData.map(() => null);

      if (initialFields.length === 0) {
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 400);
      }
    }
  }, [visible, initialFields]);

  const hasStructuralChanges = () => {
    const validFields = fields.filter((f) => f.name.trim().length > 0);

    if (initialFields.length === 0 && validFields.length > 0) return true;

    if (validFields.length !== initialFields.length) return true;

    for (const field of validFields) {
      const original = initialFields.find((f) => f.id === field.id);
      if (!original) {
        return true;
      }
      if (
        original.name !== field.name.trim() ||
        original.required !== field.required
      ) {
        return true;
      }
    }

    for (const original of initialFields) {
      const exists = validFields.find((f) => f.id === original.id);
      if (!exists) {
        return true;
      }
    }

    return false;
  };

  const performSave = async (updateScope?: UpdateScope) => {
    const validFields = fields.filter((f) => f.name.trim().length > 0);

    const mappedFields = validFields.map((f, index) => ({
      id: f.id,
      name: f.name.trim(),
      position: index,
      required: f.required,
    }));

    try {
      await batchUpdateFormFields({
        pinId,
        fields: mappedFields,
        updateScope,
      });

      if (updateScope === "this_and_future" && recurrenceId) {
        await updateTemplate({
          recurrenceId,
          data: {
            formFields: mappedFields.map(({ name, position, required }) => ({
              name,
              position,
              required,
            })),
          },
        });
      }

      mixpanel.track("Form Configuration Saved", {
        pinId,
        fieldCount: validFields.length,
        updateScope: updateScope || "this_instance",
      });
      toast.success("Form configuration saved");
      onClose();
    } catch (error) {
      console.error("Failed to save form configuration:", error);
      toast.error("Failed to save form configuration");
    }
  };

  const handleSave = async () => {
    if (isParentPin && hasStructuralChanges()) {
      Keyboard.dismiss();
      await performSave("this_and_future");
      return;
    }

    if (isRecurringPin && dueDateTime && hasStructuralChanges()) {
      Keyboard.dismiss();
      setShowRecurringModal(true);
      return;
    }

    await performSave();
  };

  const handleRecurringModalConfirm = async (scope: UpdateScope) => {
    setShowRecurringModal(false);
    await performSave(scope);
  };

  const handleRecurringModalCancel = () => {
    setShowRecurringModal(false);
  };

  const updateField = (index: number, updates: Partial<LocalFormField>) => {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...updates } : f)),
    );
  };

  const deleteField = (index: number) => {
    setFields((prev) => {
      const newFields = prev
        .filter((_, i) => i !== index)
        .map((f, i) => ({ ...f, position: i }));
      inputRefs.current = newFields.map((_, i) => inputRefs.current[i] || null);
      return newFields;
    });
  };

  const addField = () => {
    const newIndex = fields.length;
    setFields((prev) => [
      ...prev,
      { name: "", required: false, position: prev.length },
    ]);

    setTimeout(() => {
      inputRefs.current[newIndex]?.focus();
      scrollViewRef.current?.scrollToEnd?.({ animated: true });
    }, 100);
  };

  const handleSubmitEditing = (index: number) => {
    if (index < fields.length - 1) {
      inputRefs.current[index + 1]?.focus();
    } else {
      Keyboard.dismiss();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.modalContainer,
          {
            backgroundColor: Colors.ui.background,
            paddingBottom: insets.bottom,
            paddingTop: Platform.OS === "android" ? insets.top : 0,
          },
        ]}
      >
        <View
          style={[
            styles.header,
            {
              borderBottomColor: Colors.ui.border,
              backgroundColor: Colors.ui.card,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.headerButton}
            onPress={onClose}
            disabled={isBatchUpdating}
          >
            <Feather name="x" size={24} color={Colors.ui.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: Colors.ui.text }]}>
            Configure Form
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleSave}
            disabled={isBatchUpdating}
          >
            {isBatchUpdating ? (
              <Spinner size="small" color={Colors.blue.medium} noContainer />
            ) : (
              <Text style={[styles.doneText, { color: Colors.blue.medium }]}>
                Done
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <KeyboardAwareScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bottomOffset={160}
          extraKeyboardSpace={40}
        >
          <View
            style={[
              styles.helperBox,
              {
                backgroundColor: Colors.iconBg.blue,
                borderColor: Colors.blue.light,
              },
            ]}
          >
            <Text style={[styles.helperText, { color: Colors.blue.medium }]}>
              Add fields to collect data when completing this pin. For example:
              meter readings, temperature values, or inspection notes.
            </Text>
          </View>

          {fields.map((field, index) => (
            <View
              key={field.id || `new-${index}`}
              style={[
                styles.fieldCard,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                },
              ]}
            >
              <View style={styles.fieldCardHeader}>
                <Text
                  style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}
                >
                  Field {index + 1}
                </Text>
                <TouchableOpacity
                  onPress={() => deleteField(index)}
                  disabled={isBatchUpdating}
                >
                  <Text
                    style={[styles.deleteText, { color: Colors.red.medium }]}
                  >
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.inputLabel, { color: Colors.ui.textMuted }]}>
                Field Name
              </Text>
              <TextInput
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={[
                  styles.textInput,
                  {
                    backgroundColor: Colors.ui.card,
                    borderColor: Colors.ui.border,
                    color: Colors.ui.text,
                  },
                ]}
                value={field.name}
                onChangeText={(text) => updateField(index, { name: text })}
                placeholder="e.g., Meter Reading, Temperature"
                placeholderTextColor={Colors.ui.textMuted}
                editable={!isBatchUpdating}
                returnKeyType={index < fields.length - 1 ? "next" : "done"}
                onSubmitEditing={() => handleSubmitEditing(index)}
                blurOnSubmit={false}
                inputAccessoryViewID={
                  Platform.OS === "ios" ? INPUT_ACCESSORY_ID : undefined
                }
              />

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() =>
                  updateField(index, { required: !field.required })
                }
                disabled={isBatchUpdating}
              >
                <Checkbox
                  checked={field.required}
                  size={20}
                  checkedColor={Colors.blue.medium}
                  uncheckedBorderColor={Colors.ui.border}
                  checkColor="white"
                  checkSize={14}
                  checkboxStyle={{ borderRadius: 4 }}
                />
                <Text style={[styles.checkboxLabel, { color: Colors.ui.text }]}>
                  Required
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity
            style={[
              styles.addFieldButton,
              {
                borderColor: Colors.blue.medium,
                backgroundColor: Colors.ui.card,
              },
            ]}
            onPress={addField}
            disabled={isBatchUpdating}
          >
            <Text
              style={[styles.addFieldButtonText, { color: Colors.blue.medium }]}
            >
              + Add Field
            </Text>
          </TouchableOpacity>
        </KeyboardAwareScrollView>

        {Platform.OS === "ios" && (
          <InputAccessoryView nativeID={INPUT_ACCESSORY_ID}>
            <View
              style={[
                styles.inputAccessory,
                {
                  backgroundColor: Colors.ui.separator,
                  borderTopColor: Colors.ui.border,
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => Keyboard.dismiss()}
                style={styles.accessoryButton}
              >
                <Text
                  style={[
                    styles.accessoryButtonText,
                    { color: Colors.blue.medium },
                  ]}
                >
                  Done
                </Text>
              </TouchableOpacity>
            </View>
          </InputAccessoryView>
        )}
      </View>

      {isRecurringPin && dueDateTime && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringModalCancel}
          onConfirm={handleRecurringModalConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing form fields"
          contextDescription="Field structure and required settings will be updated for the selected scope."
          options={getEditScopeOptions(formatInstanceDate(dueDateTime))}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 12 : 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  doneText: {
    fontSize: 17,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 12,
  },
  helperBox: {
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
  },
  helperText: {
    fontSize: 13,
    lineHeight: 20,
  },
  fieldCard: {
    borderRadius: 10,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  fieldCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  deleteText: {
    fontSize: 14,
    fontWeight: "500",
  },
  inputLabel: {
    fontSize: 12,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  checkboxLabel: {
    fontSize: 14,
  },
  addFieldButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  addFieldButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  inputAccessory: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  accessoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  accessoryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default FormConfigureModal;
