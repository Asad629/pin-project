import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { useNavigation, useRouter } from "expo-router";
import { ConditionGrid, FormField, FormSelector } from "features/equipment";
import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { PinAttachments } from "shared/components/Images";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import { FloatingActionButton, PageSheetModal } from "shared/components/ui";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useEndOfLifeDate,
  useEquipmentCapitalCost,
  useEquipmentCondition,
  useEquipmentFormActions,
  useEquipmentMedia,
  useEquipmentModelName,
  useEquipmentName,
  useEquipmentSerialNumber,
  useInstallDate,
  useSelectedDepartments,
  useSelectedEquipmentType,
  useSelectedManufacturer,
} from "stores";

export default function NewEquipmentScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const selectedEquipmentType = useSelectedEquipmentType();
  const selectedManufacturer = useSelectedManufacturer();
  const selectedDepartments = useSelectedDepartments();
  const installDate = useInstallDate();
  const endOfLifeDate = useEndOfLifeDate();
  const name = useEquipmentName();
  const serialNumber = useEquipmentSerialNumber();
  const modelName = useEquipmentModelName();
  const condition = useEquipmentCondition();
  const capitalCost = useEquipmentCapitalCost();
  const media = useEquipmentMedia();
  const {
    resetEquipmentState,
    setSelectedManufacturer,
    setSelectedEquipmentType,
    setSelectedDepartments,
    setInstallDate,
    setEndOfLifeDate,
    setName,
    setSerialNumber,
    setModelName,
    setCondition,
    setCapitalCost,
    addMedia,
    removeMedia,
  } = useEquipmentFormActions();
  const [showInstallDatePicker, setShowInstallDatePicker] = useState(false);
  const [showEndOfLifeDatePicker, setShowEndOfLifeDatePicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [tempInstallDate, setTempInstallDate] = useState(new Date());
  const [tempEndOfLifeDate, setTempEndOfLifeDate] = useState(new Date());

  useEffect(() => {
    resetEquipmentState();
    mixpanel.track("Page Viewed", { page: "New Equipment" });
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

  const handleSelectLocation = () => {
    router.push("/equipment/new/select-location");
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

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
    });
  }, [navigation]);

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
            value={name}
            onChangeText={setName}
          />
        </FormField>

        <FormField label="Equipment Type" required>
          <FormSelector
            value={selectedEquipmentType?.name}
            placeholder="Select type"
            onPress={() => router.push("/equipment/new/select-type")}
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
            onPress={() => router.push("/equipment/new/select-department")}
            onClear={() => setSelectedDepartments([])}
          />
        </FormField>

        <FormField label="Manufacturer">
          <FormSelector
            value={selectedManufacturer?.name}
            placeholder="Select manufacturer"
            onPress={() => router.push("/equipment/new/select-manufacturer")}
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
            onPress={() => setShowEndOfLifeDatePicker(true)}
            iconName="calendar"
            onClear={() => setEndOfLifeDate(null)}
          />
        </FormField>

        <FormField label="Condition">
          <ConditionGrid
            selectedCondition={condition}
            onConditionChange={setCondition}
          />
        </FormField>

        <FormField label="Attachments">
          <PinAttachments
            noContainer
            media={media}
            onUploadComplete={(newMedia) => {
              addMedia(newMedia);
            }}
            onUploadingChange={setIsUploading}
            onRemove={(removedMedia) => {
              removeMedia(removedMedia);
            }}
            skipConfirmation={true}
            showDocumentOption
          />
        </FormField>
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={handleSelectLocation}
        disabled={!name.trim() || !selectedEquipmentType || isUploading}
        backgroundColor={Colors.orange.medium}
        icon={<Feather name="map-pin" size={18} color="white" />}
        label="Select Location"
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
  container: {
    flex: 1,
  },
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
