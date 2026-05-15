import { Feather } from "@expo/vector-icons";
import type { IncidentReport } from "@pin/contracts/entities";
import type {
  IncidentReportPersonRequest,
  IncidentReportPersonRole,
} from "@pin/contracts/incidents";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import type { ColorPalette } from "shared/colors";
import { FloatingActionButton } from "shared/components/ui";
import { formatPhoneNumber, validateEmail, validatePhone } from "shared/utils";
import { toast } from "sonner-native";
import BooleanFormField from "src/features/create-incident/components/fields/BooleanFormField";
import DateTimeFormField from "src/features/create-incident/components/fields/DateTimeFormField";
import { FormField } from "src/features/equipment";
import useIncidentDetails from "src/hooks/incidents/useIncidentDetails";
import { useThemeColors } from "src/hooks/useThemeColors";

const PERSON_ROLES: { value: IncidentReportPersonRole; label: string }[] = [
  { value: "REPORTER", label: "Reporter" },
  { value: "INJURED_PARTY", label: "Injured Party" },
  { value: "WITNESS", label: "Witness" },
  { value: "SUSPECT", label: "Suspect" },
  { value: "OTHER", label: "Other" },
];

function SectionHeader({
  title,
  Colors,
}: {
  title: string;
  Colors: ColorPalette;
}) {
  return (
    <View
      style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
    >
      <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
        {title}
      </Text>
    </View>
  );
}

function PersonCard({
  person,
  index,
  onUpdate,
  onRemove,
  emailError,
  phoneError,
  onFieldChange,
  Colors,
}: {
  person: IncidentReportPersonRequest;
  index: number;
  onUpdate: (index: number, person: IncidentReportPersonRequest) => void;
  onRemove: (index: number) => void;
  emailError?: string;
  phoneError?: string;
  onFieldChange: (
    index: number,
    field: "email" | "phone",
    value: string,
  ) => void;
  Colors: ColorPalette;
}) {
  return (
    <View style={[styles.personCard, { backgroundColor: Colors.ui.card }]}>
      <View style={styles.personCardHeader}>
        <Text style={[styles.personCardTitle, { color: Colors.ui.text }]}>
          Person #{index + 1}
        </Text>
        <TouchableOpacity
          onPress={() => onRemove(index)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="trash-2" size={16} color={Colors.red.medium} />
        </TouchableOpacity>
      </View>
      <View style={styles.roleRow}>
        {PERSON_ROLES.map((role) => (
          <TouchableOpacity
            key={role.value}
            style={[
              styles.roleChip,
              {
                borderColor: Colors.ui.border,
                backgroundColor: Colors.ui.background,
              },
              person.role === role.value && {
                borderColor: Colors.blue.medium,
                backgroundColor: Colors.iconBg.blue,
              },
            ]}
            onPress={() => onUpdate(index, { ...person, role: role.value })}
          >
            <Text
              style={[
                styles.roleChipText,
                { color: Colors.ui.textMuted },
                person.role === role.value && {
                  color: Colors.blue.medium,
                  fontWeight: "600",
                },
              ]}
            >
              {role.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <FormField label="Name" required style={styles.personFormField}>
        <TextInput
          style={[
            styles.textInput,
            { borderColor: Colors.ui.border, color: Colors.ui.text },
          ]}
          placeholder="Full name"
          placeholderTextColor={Colors.ui.textMuted}
          value={person.name}
          onChangeText={(val) => onUpdate(index, { ...person, name: val })}
        />
      </FormField>
      <FormField
        label="Phone"
        style={styles.personFormField}
        error={phoneError}
      >
        <TextInput
          style={[
            styles.textInput,
            { borderColor: Colors.ui.border, color: Colors.ui.text },
            phoneError && { borderColor: Colors.red.medium },
          ]}
          placeholder="(305)-488-1597"
          placeholderTextColor={Colors.ui.textMuted}
          value={person.phone || ""}
          onChangeText={(val) => {
            const formatted = formatPhoneNumber(val);
            onFieldChange(index, "phone", formatted);
            onUpdate(index, { ...person, phone: formatted || null });
          }}
          keyboardType="phone-pad"
        />
      </FormField>
      <FormField
        label="Email"
        style={styles.personFormField}
        error={emailError}
      >
        <TextInput
          style={[
            styles.textInput,
            { borderColor: Colors.ui.border, color: Colors.ui.text },
            emailError && { borderColor: Colors.red.medium },
          ]}
          placeholder="Email address"
          placeholderTextColor={Colors.ui.textMuted}
          value={person.email || ""}
          onChangeText={(val) => {
            onFieldChange(index, "email", val);
            onUpdate(index, { ...person, email: val || null });
          }}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </FormField>
      <FormField label="Other Information" style={styles.personFormField}>
        <TextInput
          style={[
            styles.textInput,
            { borderColor: Colors.ui.border, color: Colors.ui.text },
          ]}
          placeholder="Additional details"
          placeholderTextColor={Colors.ui.textMuted}
          value={person.otherInformation || ""}
          onChangeText={(val) =>
            onUpdate(index, { ...person, otherInformation: val || null })
          }
        />
      </FormField>
    </View>
  );
}

function reportToFormState(report: IncidentReport) {
  return {
    incidentDetails: report.incidentDetails || "",
    timeOfIncident: report.timeOfIncident || "",
    cctvFootageBookmarked: report.cctvFootageBookmarked,
    partiesNotified: report.partiesNotified || "",
    lawEnforcementNeeded: report.lawEnforcementNeeded,
    trespassNoticeIssued: report.trespassNoticeIssued,
    vehicleDescription: report.vehicleDescription || "",
    vehicleState: report.vehicleState || "",
    vehiclePlateNumber: report.vehiclePlateNumber || "",
    propertyDamageItems: report.propertyDamageItems || "",
    propertyDamageValue: report.propertyDamageValue || "",
    transportedToHospital: report.transportedToHospital,
    signedRMA: report.signedRMA,
    officerName: report.officerName || "",
    officerBadgeNumber: report.officerBadgeNumber || "",
    persons: (report.persons || []).map((p) => ({
      role: p.role,
      name: p.name,
      phone: p.phone || null,
      email: p.email || null,
      otherInformation: p.otherInformation || null,
    })),
  };
}

function getInitialFormState() {
  return {
    incidentDetails: "",
    timeOfIncident: "",
    cctvFootageBookmarked: false,
    partiesNotified: "",
    lawEnforcementNeeded: false,
    trespassNoticeIssued: false,
    vehicleDescription: "",
    vehicleState: "",
    vehiclePlateNumber: "",
    propertyDamageItems: "",
    propertyDamageValue: "",
    transportedToHospital: false,
    signedRMA: false,
    officerName: "",
    officerBadgeNumber: "",
    persons: [] as IncidentReportPersonRequest[],
  };
}

type FormState = ReturnType<typeof getInitialFormState>;

function formStateToPayload(form: FormState) {
  return {
    incidentDetails: form.incidentDetails || null,
    timeOfIncident: form.timeOfIncident || null,
    cctvFootageBookmarked: form.cctvFootageBookmarked,
    partiesNotified: form.partiesNotified || null,
    lawEnforcementNeeded: form.lawEnforcementNeeded,
    trespassNoticeIssued: form.trespassNoticeIssued,
    vehicleDescription: form.vehicleDescription || null,
    vehicleState: form.vehicleState || null,
    vehiclePlateNumber: form.vehiclePlateNumber || null,
    propertyDamageItems: form.propertyDamageItems || null,
    propertyDamageValue: form.propertyDamageValue || null,
    transportedToHospital: form.transportedToHospital,
    signedRMA: form.signedRMA,
    officerName: form.officerName || null,
    officerBadgeNumber: form.officerBadgeNumber || null,
    persons: form.persons,
  };
}

export default function EditReportScreen() {
  const Colors = useThemeColors();
  const {
    id: incidentId,
    reportId,
    mode,
  } = useLocalSearchParams<{
    id: string;
    reportId?: string;
    mode?: string;
  }>();
  const router = useRouter();
  const navigation = useNavigation();
  const isCreateMode = mode === "create";

  const {
    incident,
    reports,
    isLoading,
    createReport,
    isCreatingReport,
    updateReportItem,
    isUpdatingReportItem,
  } = useIncidentDetails(incidentId);

  const report = useMemo(
    () => (reportId ? reports.find((r) => r.id === reportId) : undefined),
    [reports, reportId],
  );

  const nextReportNumber = useMemo(() => {
    if (!isCreateMode) return undefined;
    const max = reports.reduce((m, r) => Math.max(m, r.reportNumber), 0);
    return max + 1;
  }, [isCreateMode, reports]);

  useLayoutEffect(() => {
    if (isCreateMode) {
      navigation.setOptions({
        title: nextReportNumber
          ? `New Report #${nextReportNumber}`
          : "New Report",
      });
    } else if (report) {
      navigation.setOptions({
        title: `Edit Report #${report.reportNumber}`,
      });
    }
  }, [navigation, report, isCreateMode, nextReportNumber]);

  const [formData, setFormData] = useState<FormState>(getInitialFormState);
  const [initialized, setInitialized] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  if (!initialized && !isCreateMode && report) {
    setFormData(reportToFormState(report));
    setInitialized(true);
  }

  if (!initialized && isCreateMode && incident) {
    setInitialized(true);
  }

  const updateField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
      setHasChanges(true);
    },
    [],
  );

  const handleAddPerson = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      persons: [
        ...prev.persons,
        {
          role: "WITNESS" as IncidentReportPersonRole,
          name: "",
          phone: null,
          email: null,
          otherInformation: null,
        },
      ],
    }));
    setHasChanges(true);
  }, []);

  const handleUpdatePerson = useCallback(
    (index: number, person: IncidentReportPersonRequest) => {
      setFormData((prev) => ({
        ...prev,
        persons: prev.persons.map((p, i) => (i === index ? person : p)),
      }));
      setHasChanges(true);
    },
    [],
  );

  const handleRemovePerson = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      persons: prev.persons.filter((_, i) => i !== index),
    }));
    setHasChanges(true);
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next[`person-${index}-email`];
      delete next[`person-${index}-phone`];
      return next;
    });
  }, []);

  const handleFieldChange = useCallback(
    (index: number, field: "email" | "phone", _value: string) => {
      const errorKey = `person-${index}-${field}`;
      if (validationErrors[errorKey]) {
        setValidationErrors((prev) => {
          const next = { ...prev };
          delete next[errorKey];
          return next;
        });
      }
    },
    [validationErrors],
  );

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    formData.persons.forEach((person, index) => {
      if (person.name.trim()) {
        if (
          person.email &&
          person.email.trim() &&
          !validateEmail(person.email)
        ) {
          errors[`person-${index}-email`] =
            "Please enter a valid email address";
        }
        if (
          person.phone &&
          person.phone.trim() &&
          !validatePhone(person.phone)
        ) {
          errors[`person-${index}-phone`] =
            "Please enter a valid phone number (10-11 digits)";
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  if (isLoading || !incident) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: Colors.ui.background },
        ]}
      >
        <ActivityIndicator size="large" color={Colors.blue.medium} />
      </View>
    );
  }

  if (!isCreateMode && !report) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: Colors.ui.background },
        ]}
      >
        <Text style={[styles.errorText, { color: Colors.ui.textMuted }]}>
          Report not found
        </Text>
      </View>
    );
  }

  const isSaving = isCreateMode ? isCreatingReport : isUpdatingReportItem;

  const handleSave = async () => {
    if (isSaving || !hasChanges) return;

    if (!validateForm()) {
      toast.warning("Please fix validation errors before saving");
      return;
    }

    try {
      const payload = formStateToPayload(formData);
      if (isCreateMode) {
        await createReport({ incidentId, data: payload });
        toast.success("Report created");
      } else {
        await updateReportItem({
          incidentId,
          reportId: report!.id,
          data: payload,
        });
        toast.success("Report updated");
      }
      router.back();
    } catch {
      toast.error(
        isCreateMode ? "Failed to create report" : "Failed to update report",
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={150}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader title="Incident Details" Colors={Colors} />
        <FormField label="Incident Details">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Describe the incident..."
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.incidentDetails}
            onChangeText={(val) => updateField("incidentDetails", val)}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </FormField>
        <DateTimeFormField
          label="Time of Incident"
          value={formData.timeOfIncident}
          onChange={(val) => updateField("timeOfIncident", val)}
          required={false}
        />

        <SectionHeader title="Persons Involved" Colors={Colors} />
        {formData.persons.map((person, index) => (
          <PersonCard
            key={index}
            person={person}
            index={index}
            onUpdate={handleUpdatePerson}
            onRemove={handleRemovePerson}
            emailError={validationErrors[`person-${index}-email`]}
            phoneError={validationErrors[`person-${index}-phone`]}
            onFieldChange={handleFieldChange}
            Colors={Colors}
          />
        ))}
        <TouchableOpacity
          style={[styles.addPersonButton, { borderColor: Colors.blue.medium }]}
          onPress={handleAddPerson}
        >
          <Feather name="plus" size={16} color={Colors.blue.medium} />
          <Text style={[styles.addPersonText, { color: Colors.blue.medium }]}>
            Add Person
          </Text>
        </TouchableOpacity>

        <SectionHeader title="Evidence & Response" Colors={Colors} />
        <BooleanFormField
          label="CCTV Footage Bookmarked"
          value={formData.cctvFootageBookmarked}
          onChange={(val) => updateField("cctvFootageBookmarked", val)}
          required={false}
        />
        <FormField label="Parties Notified">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Who was notified?"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.partiesNotified}
            onChangeText={(val) => updateField("partiesNotified", val)}
          />
        </FormField>
        <BooleanFormField
          label="Law Enforcement Needed"
          value={formData.lawEnforcementNeeded}
          onChange={(val) => updateField("lawEnforcementNeeded", val)}
          required={false}
        />
        <BooleanFormField
          label="Trespass Notice Issued"
          value={formData.trespassNoticeIssued}
          onChange={(val) => updateField("trespassNoticeIssued", val)}
          required={false}
        />

        <SectionHeader title="Vehicle Information" Colors={Colors} />
        <FormField label="Vehicle Description">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Make, model, color..."
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.vehicleDescription}
            onChangeText={(val) => updateField("vehicleDescription", val)}
          />
        </FormField>
        <FormField label="Vehicle State / Province">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="e.g. Ontario, California"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.vehicleState}
            onChangeText={(val) => updateField("vehicleState", val)}
          />
        </FormField>
        <FormField label="License Plate Number">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Plate number"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.vehiclePlateNumber}
            onChangeText={(val) => updateField("vehiclePlateNumber", val)}
          />
        </FormField>

        <SectionHeader title="Property Damage" Colors={Colors} />
        <FormField label="Items Damaged">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Describe damaged items"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.propertyDamageItems}
            onChangeText={(val) => updateField("propertyDamageItems", val)}
          />
        </FormField>
        <FormField label="Estimated Value">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Estimated damage value"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.propertyDamageValue}
            onChangeText={(val) => updateField("propertyDamageValue", val)}
          />
        </FormField>

        <SectionHeader title="Medical Response" Colors={Colors} />
        <BooleanFormField
          label="Transported to Hospital"
          value={formData.transportedToHospital}
          onChange={(val) => updateField("transportedToHospital", val)}
          required={false}
        />
        <BooleanFormField
          label="Signed RMA (Refusal of Medical Assistance)"
          value={formData.signedRMA}
          onChange={(val) => updateField("signedRMA", val)}
          required={false}
        />

        <SectionHeader title="Reporting Officer" Colors={Colors} />
        <FormField label="Officer Name">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Officer name"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.officerName}
            onChangeText={(val) => updateField("officerName", val)}
          />
        </FormField>
        <FormField label="Badge Number">
          <TextInput
            style={[
              styles.textInput,
              { borderColor: Colors.ui.border, color: Colors.ui.text },
            ]}
            placeholder="Badge number"
            placeholderTextColor={Colors.ui.textMuted}
            value={formData.officerBadgeNumber}
            onChangeText={(val) => updateField("officerBadgeNumber", val)}
          />
        </FormField>
      </KeyboardAwareScrollView>
      <FloatingActionButton
        onPress={handleSave}
        icon={<Feather name="check" size={18} color="white" />}
        label="Save"
        disabled={!hasChanges}
        isLoading={isSaving}
        backgroundColor={Colors.green.medium}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 15,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: "600",
  },
  personCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    gap: 4,
  },
  personCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  personCardTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  roleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  roleChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  roleChipText: {
    fontSize: 12,
  },
  addPersonButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 8,
    borderStyle: "dashed",
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  addPersonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  personFormField: {
    marginBottom: 12,
  },
});
