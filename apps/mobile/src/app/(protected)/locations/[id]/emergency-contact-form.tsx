import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  KeyboardAwareScrollView,
  KeyboardToolbar,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { extractErrorMessage } from "services/api/client";
import { toast } from "sonner-native";
import useLocationDetails from "src/hooks/locations/useLocationDetails";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FormState {
  name: string;
  title: string;
  phone: string;
  email: string;
}

export default function EmergencyContactFormScreen() {
  const {
    id: locationId,
    contactId,
    contactName,
    contactTitle,
    contactPhone,
    contactEmail,
  } = useLocalSearchParams<{
    id: string;
    contactId?: string;
    contactName?: string;
    contactTitle?: string;
    contactPhone?: string;
    contactEmail?: string;
  }>();

  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addEmergencyContact, updateEmergencyContact } =
    useLocationDetails(locationId);

  const isEditing = !!contactId;

  const [form, setForm] = useState<FormState>({
    name: contactName || "",
    title: contactTitle || "",
    phone: contactPhone || "",
    email: contactEmail || "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async () => {
    const trimmed = {
      name: form.name.trim() || null,
      title: form.title.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
    };

    if (!trimmed.name && !trimmed.phone && !trimmed.email) {
      setErrorMessage("Please fill in at least one field");
      return;
    }

    setErrorMessage(null);
    try {
      setIsSaving(true);
      if (isEditing && contactId) {
        await updateEmergencyContact({ contactId, data: trimmed });
        toast.success("Contact updated");
      } else {
        await addEmergencyContact(trimmed);
        toast.success("Contact added");
      }
      router.back();
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, "Failed to save contact"));
    } finally {
      setIsSaving(false);
    }
  };

  const fields = [
    {
      key: "name" as const,
      label: "Name",
      placeholder: "Contact name",
      keyboard: "default" as const,
    },
    {
      key: "title" as const,
      label: "Title",
      placeholder: "e.g. Building Manager",
      keyboard: "default" as const,
    },
    {
      key: "phone" as const,
      label: "Phone",
      placeholder: "Phone number",
      keyboard: "phone-pad" as const,
    },
    {
      key: "email" as const,
      label: "Email",
      placeholder: "Email address",
      keyboard: "email-address" as const,
    },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: isEditing ? "Edit Contact" : "New Contact",
          headerRight: () => (
            <TouchableOpacity
              onPress={handleSave}
              disabled={isSaving}
              style={styles.saveHeaderTouchable}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={Colors.blue.medium} />
              ) : (
                <Text
                  style={[
                    styles.saveHeaderButton,
                    { color: Colors.blue.medium },
                  ]}
                >
                  Save
                </Text>
              )}
            </TouchableOpacity>
          ),
        }}
      />
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <KeyboardAwareScrollView
          contentInsetAdjustmentBehavior="automatic"
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          bottomOffset={150}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.formCard, { backgroundColor: Colors.ui.card }]}>
            {fields.map((field, index) => (
              <View key={field.key}>
                {index > 0 && (
                  <View
                    style={[
                      styles.divider,
                      { backgroundColor: Colors.ui.border },
                    ]}
                  />
                )}
                <View style={styles.fieldRow}>
                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {field.label}
                  </Text>
                  <TextInput
                    style={[styles.fieldInput, { color: Colors.ui.text }]}
                    placeholder={field.placeholder}
                    placeholderTextColor={Colors.ui.textSecondary}
                    value={form[field.key]}
                    onChangeText={(v) =>
                      setForm((f) => ({ ...f, [field.key]: v }))
                    }
                    keyboardType={field.keyboard}
                    autoCapitalize={field.key === "email" ? "none" : "words"}
                  />
                </View>
              </View>
            ))}
          </View>

          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
        </KeyboardAwareScrollView>
        <KeyboardToolbar insets={{ left: insets.left, right: insets.right }} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  contentContainer: { padding: 16, paddingBottom: 100 },
  saveHeaderTouchable: { paddingHorizontal: 8 },
  saveHeaderButton: { fontSize: 17, fontWeight: "600" },
  formCard: { borderRadius: 10, overflow: "hidden" },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
  },
  fieldLabel: { fontSize: 15, fontWeight: "400", width: 60 },
  fieldInput: { flex: 1, fontSize: 15, padding: 0 },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    marginTop: 12,
    paddingHorizontal: 4,
  },
});
