import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FormField, FormSelector } from "features/equipment";
import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Spinner } from "shared/components";
import { FloatingActionButton, PageSheetModal } from "shared/components/ui";
import { toast } from "sonner-native";
import { useEquipmentDetails } from "src/hooks/equipment";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useEndOfLifeDate,
  useEquipmentCapitalCost,
  useEquipmentFormActions,
  useEquipmentModelName,
  useEquipmentName,
  useEquipmentSerialNumber,
  useInstallDate,
  useSelectedDepartments,
  useSelectedEquipmentType,
  useSelectedManufacturer,
} from "src/stores";

export default function EditEquipmentScreen() {
  const Colors = useThemeColors();
  const { id: equipmentId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { equipment, isLoading, updateEquipment, isUpdatingEquipment } =
    useEquipmentDetails(equipmentId);
  const name = useEquipmentName();
  const serialNumber = useEquipmentSerialNumber();
  const modelName = useEquipmentModelName();
  const selectedEquipmentType = useSelectedEquipmentType();
  const selectedManufacturer = useSelectedManufacturer();
  const selectedDepartments = useSelectedDepartments();
  const installDate = useInstallDate();
  const endOfLifeDate = useEndOfLifeDate();
  const capitalCost = useEquipmentCapitalCost();

  const {
    setName,
    setSerialNumber,
    setModelName,
    setSelectedEquipmentType,
    setSelectedManufacturer,
    setSelectedDepartments,
    setInstallDate,
    setEndOfLifeDate,
    setCapitalCost,
    resetEquipmentState,
  } = useEquipmentFormActions();
  const [showInstallDatePicker, setShowInstallDatePicker] = useState(false);
  const [showEndOfLifeDatePicker, setShowEndOfLifeDatePicker] = useState(false);
  const [tempInstallDate, setTempInstallDate] = useState(new Date());
  const [tempEndOfLifeDate, setTempEndOfLifeDate] = useState(new Date());

  useEffect(() => {
    resetEquipmentState();
    mixpanel.track("Page Viewed", { page: "Equipment Edit" });
  }, [resetEquipmentState]);

  useEffect(() => {
    if (showInstallDatePicker) {
      setTempInstallDate(installDate || new Date());
    }
  }, [showInstallDatePicker, installDate]);

  useEffect(() => {
    if (showEndOfLifeDatePicker) {
      setTempEndOfLifeDate(endOfLifeDate || new Date());
    }
  }, [showEndOfLifeDatePicker, endOfLifeDate]);

  useEffect(() => {
    if (equipment) {
      setName(equipment.name || "");
      setSerialNumber(equipment.serialNumber || "");
      setModelName(equipment.modelName || "");
      setInstallDate(
        equipment.installDate ? new Date(equipment.installDate) : null,
      );
      setEndOfLifeDate(
        equipment.endOfLifeDate ? new Date(equipment.endOfLifeDate) : null,
      );
      setCapitalCost(
        equipment.capitalCost != null ? String(equipment.capitalCost) : "",
      );
      setSelectedEquipmentType(equipment.equipmentType);
      if (equipment.manufacturer) {
        setSelectedManufacturer(equipment.manufacturer);
      }
      setSelectedDepartments(equipment.departments ?? []);
    }
  }, [
    equipment,
    setName,
    setSerialNumber,
    setModelName,
    setInstallDate,
    setEndOfLifeDate,
    setCapitalCost,
    setSelectedEquipmentType,
    setSelectedManufacturer,
    setSelectedDepartments,
  ]);

  const handleUpdateEquipment = async () => {
    try {
      const equipmentData = {
        name: name.trim(),
        equipmentTypeId: selectedEquipmentType?.id,
        serialNumber: serialNumber.trim() || null,
        modelName: modelName.trim() || null,
        manufacturerId: selectedManufacturer?.id || null,
        departmentIds: selectedDepartments.map((d) => d.id),
        installDate: installDate ? installDate.toISOString() : null,
        endOfLifeDate: endOfLifeDate ? endOfLifeDate.toISOString() : null,
        capitalCost: capitalCost ? parseFloat(capitalCost) : null,
      };

      await updateEquipment(equipmentData);

      mixpanel.track("Equipment Updated", {
        equipmentId,
        equipmentType: selectedEquipmentType?.name,
      });

      resetEquipmentState();
      router.back();
    } catch (error) {
      console.error("Error updating equipment:", error);
      toast.error("Failed to update equipment");
    }
  };

  const handleInstallDateChange = (_event: any, date?: Date) => {
    if (date) {
      const normalized = new Date(date);
      normalized.setHours(9, 0, 0, 0);
      setTempInstallDate(normalized);
    }
  };

  const handleInstallDateConfirm = () => {
    const normalized = new Date(tempInstallDate);
    normalized.setHours(9, 0, 0, 0);
    setInstallDate(normalized);
    setShowInstallDatePicker(false);
  };

  const handleInstallDateCancel = () => {
    setShowInstallDatePicker(false);
  };

  const handleEndOfLifeDateChange = (_event: any, date?: Date) => {
    if (date) {
      const normalized = new Date(date);
      normalized.setHours(9, 0, 0, 0);
      setTempEndOfLifeDate(normalized);
    }
  };

  const handleEndOfLifeDateConfirm = () => {
    const normalized = new Date(tempEndOfLifeDate);
    normalized.setHours(9, 0, 0, 0);
    setEndOfLifeDate(normalized);
    setShowEndOfLifeDatePicker(false);
  };

  const handleEndOfLifeDateCancel = () => {
    setShowEndOfLifeDatePicker(false);
  };

  if (isLoading) {
    return <Spinner />;
  }

  if (!equipment) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: Colors.ui.textSecondary }]}>
          Equipment not found
        </Text>
      </View>
    );
  }

  return (
    <>
      <KeyboardAwareScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={[styles.scrollView, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={150}
        showsVerticalScrollIndicator={false}
      >
        <FormField label="Equipment Name" required>
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="e.g., Main HVAC Unit, Fire Extinguisher #1"
            placeholderTextColor={Colors.ui.textSecondary}
            value={name}
            onChangeText={setName}
          />
        </FormField>

        <FormField label="Equipment Type" required>
          <FormSelector
            value={selectedEquipmentType?.name}
            placeholder="Select type"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() =>
              router.push({
                pathname: "/equipment/[id]/select-type",
                params: {
                  id: equipmentId,
                  currentTypeId: selectedEquipmentType?.id,
                },
              })
            }
            onClear={() => setSelectedEquipmentType(null)}
          />
        </FormField>

        <FormField label="Departments">
          <FormSelector
            value={
              selectedDepartments.length > 0
                ? selectedDepartments.map((d) => d.name).join(", ")
                : undefined
            }
            placeholder="Select departments"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() =>
              router.push({
                pathname: "/equipment/[id]/select-department",
                params: { id: equipmentId },
              })
            }
            onClear={() => setSelectedDepartments([])}
          />
        </FormField>

        <FormField label="Manufacturer">
          <FormSelector
            value={selectedManufacturer?.name}
            placeholder="Select manufacturer"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() =>
              router.push({
                pathname: "/equipment/[id]/select-manufacturer",
                params: {
                  id: equipmentId,
                  currentManufacturerId: selectedManufacturer?.id,
                },
              })
            }
            onClear={() => setSelectedManufacturer(null)}
          />
        </FormField>

        <FormField label="Serial Number">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Equipment serial number"
            placeholderTextColor={Colors.ui.textSecondary}
            value={serialNumber}
            onChangeText={setSerialNumber}
          />
        </FormField>

        <FormField label="Model">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Equipment model"
            placeholderTextColor={Colors.ui.textSecondary}
            value={modelName}
            onChangeText={setModelName}
          />
        </FormField>

        <FormField label="Capital Cost">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Estimated replacement cost"
            placeholderTextColor={Colors.ui.textSecondary}
            value={capitalCost}
            onChangeText={setCapitalCost}
            keyboardType="decimal-pad"
          />
        </FormField>

        <FormField label="Install Date">
          <FormSelector
            value={
              installDate ? dayjs(installDate).format("MM/DD/YYYY") : undefined
            }
            placeholder="mm/dd/yyyy"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() => setShowInstallDatePicker(true)}
            iconName="calendar"
            onClear={() => setInstallDate(null)}
          />
        </FormField>

        <FormField label="End of Life Date">
          <FormSelector
            value={
              endOfLifeDate
                ? dayjs(endOfLifeDate).format("MM/DD/YYYY")
                : undefined
            }
            placeholder="mm/dd/yyyy"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() => setShowEndOfLifeDatePicker(true)}
            iconName="calendar"
            onClear={() => setEndOfLifeDate(null)}
          />
        </FormField>
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={handleUpdateEquipment}
        disabled={!name.trim() || !selectedEquipmentType || isUpdatingEquipment}
        isLoading={isUpdatingEquipment}
        backgroundColor={Colors.orange.medium}
        icon={<Feather name="check" size={18} color="white" />}
        label="Update Equipment"
      />

      {/* Install Date Picker - Android */}
      {Platform.OS === "android" && showInstallDatePicker && (
        <DateTimePicker
          value={tempInstallDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            if (event.type === "dismissed") {
              setShowInstallDatePicker(false);
              return;
            }
            if (date && event.type === "set") {
              const normalized = new Date(date);
              normalized.setHours(9, 0, 0, 0);
              setShowInstallDatePicker(false);
              setTempInstallDate(normalized);
              setInstallDate(normalized);
            }
          }}
        />
      )}

      {/* Install Date Picker - iOS */}
      <PageSheetModal
        visible={showInstallDatePicker && Platform.OS !== "android"}
        onClose={handleInstallDateCancel}
        onConfirm={handleInstallDateConfirm}
        title="Install Date"
      >
        <View style={styles.datePickerContent}>
          <Text style={[styles.datePickerSubtitle, { color: Colors.ui.text }]}>
            When was this equipment installed?
          </Text>
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              value={tempInstallDate}
              mode="date"
              display="inline"
              onChange={handleInstallDateChange}
            />
          </View>
          {installDate && (
            <TouchableOpacity
              style={[
                styles.removeDateButton,
                { borderTopColor: Colors.ui.border },
              ]}
              onPress={() => {
                setInstallDate(null);
                setShowInstallDatePicker(false);
              }}
            >
              <Text
                style={[
                  styles.removeDateButtonText,
                  { color: Colors.red.medium },
                ]}
              >
                Remove Install Date
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </PageSheetModal>

      {/* End of Life Date Picker - Android */}
      {Platform.OS === "android" && showEndOfLifeDatePicker && (
        <DateTimePicker
          value={tempEndOfLifeDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            if (event.type === "dismissed") {
              setShowEndOfLifeDatePicker(false);
              return;
            }
            if (date && event.type === "set") {
              const normalized = new Date(date);
              normalized.setHours(9, 0, 0, 0);
              setShowEndOfLifeDatePicker(false);
              setTempEndOfLifeDate(normalized);
              setEndOfLifeDate(normalized);
            }
          }}
        />
      )}

      {/* End of Life Date Picker - iOS */}
      <PageSheetModal
        visible={showEndOfLifeDatePicker && Platform.OS !== "android"}
        onClose={handleEndOfLifeDateCancel}
        onConfirm={handleEndOfLifeDateConfirm}
        title="End of Life Date"
      >
        <View style={styles.datePickerContent}>
          <Text style={[styles.datePickerSubtitle, { color: Colors.ui.text }]}>
            When will this equipment reach end of life?
          </Text>
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              value={tempEndOfLifeDate}
              mode="date"
              display="inline"
              onChange={handleEndOfLifeDateChange}
            />
          </View>
          {endOfLifeDate && (
            <TouchableOpacity
              style={[
                styles.removeDateButton,
                { borderTopColor: Colors.ui.border },
              ]}
              onPress={() => {
                setEndOfLifeDate(null);
                setShowEndOfLifeDatePicker(false);
              }}
            >
              <Text
                style={[
                  styles.removeDateButtonText,
                  { color: Colors.red.medium },
                ]}
              >
                Remove End of Life Date
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </PageSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    marginBottom: Platform.OS === "ios" ? 0 : 24,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  readOnlyField: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  readOnlyText: {
    fontSize: 15,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
  },
  datePickerContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  datePickerSubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 8,
  },
  datePickerContainer: {
    alignItems: "center",
  },
  removeDateButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 16,
    borderTopWidth: 1,
  },
  removeDateButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
