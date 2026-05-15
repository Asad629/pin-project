import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { FormField, FormSelector } from "features/equipment";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { PinAttachments } from "shared/components/Images";
import { FloatingActionButton } from "shared/components/ui";
import { toast } from "sonner-native";
import { useInventoryDetails } from "src/hooks";
import { useLocationMap } from "src/hooks/inventory/useLocationMap";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { updateInventory } from "src/services/inventory";
import { useInventoryFormActions, useInventoryFormState } from "stores";

export default function FormData() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const { id } = useLocalSearchParams();
  const { inventory, refetch } = id ? useInventoryDetails(id.toString()) : {};
  const {
    name,
    internalId,
    physicalLocation,
    quantityOnHand,
    minThreshold,
    maxQuantityOnHand,
    unit,
    costPerUnit,
    selectedCategory,
    selectedDepartment,
    selectedSupplier,
    selectedEquipment,
    media,
  } = useInventoryFormState();
  const {
    handleEquipmentSelected,
    handleSubmit: handleCreateInventory,
    isLoading: isCreatingInventory,
  } = useLocationMap();

  const {
    setName,
    setInternalId,
    setPhysicalLocation,
    setQuantityOnHand,
    setMinThreshold,
    setMaxQuantityOnHand,
    setUnit,
    setCostPerUnit,
    setSelectedCategory,
    setSelectedDepartment,
    setSelectedSupplier,
    setSelectedEquipment,
    addMedia,
    removeMedia,
    resetInventoryState,
  } = useInventoryFormActions();

  const [isUploading, setIsUploading] = useState(false);
  const [costInput, setCostInput] = useState(String(costPerUnit || ""));

  useEffect(() => {
    if (inventory) {
      setName(inventory.name);
      setInternalId(inventory?.internalId);
      setPhysicalLocation(inventory?.physicalLocation);
      setQuantityOnHand(inventory.quantityOnHand ?? 0);
      setMinThreshold(inventory?.minThreshold ?? 0);
      setMaxQuantityOnHand(inventory?.maxQuantityOnHand ?? 0);
      setUnit(inventory?.unit);
      setCostPerUnit(inventory?.costPerUnit);
      setCostInput(inventory?.costPerUnit?.toString());
      setSelectedCategory(inventory?.category);
      setSelectedDepartment(inventory?.department);
      setSelectedSupplier(inventory?.supplier);
      setSelectedEquipment(inventory.equipment);
    } else {
      resetInventoryState();
    }
  }, [inventory, setName]);

  useEffect(() => {
    mixpanel.track("Page Viewed", {
      page: !id ? "New Inventory" : "Update Inventory",
    });
  }, [resetInventoryState]);

  const handleSelectLocation = () => {
    router.push(
      id
        ? `/inventory/${id}/select-location`
        : "/inventory/new/select-location",
    );
  };

  const handleUpdateInventory = async () => {
    try {
      const inventoryData = {
        name,
        internalId: internalId?.trim() ?? "",
        quantityOnHand: quantityOnHand ?? 0,
        maxQuantityOnHand: maxQuantityOnHand ?? 0,
        minThreshold: minThreshold ?? 0,
        unit: unit?.trim() ?? "",
        costPerUnit: Number(costPerUnit) ?? 0,
        physicalLocation: physicalLocation?.trim() ?? "",
        departmentId: selectedDepartment?.id,
        categoryId: selectedCategory?.id,
        supplierId: selectedSupplier?.id,
      };

      await updateInventory(id.toString(), inventoryData);

      mixpanel.track("Inventory Updated", {
        inventoryId: id,
        category: selectedCategory?.name,
        quantity: quantityOnHand,
      });
      refetch();
      router.back();
    } catch (error) {
      console.error("Error updating inventory:", error);
      toast.error("Failed to update equipment");
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: id ? "Update Inventory" : "New Inventory",
      headerBackButtonDisplayMode: "minimal",
    });
  }, [navigation, id]);

  useEffect(() => {
    handleEquipmentSelected(selectedEquipment);
  }, [selectedEquipment]);

  const isFormValid =
    name.trim().length > 0 &&
    selectedCategory !== null &&
    selectedDepartment !== null &&
    !isUploading;

  const hasEquipmentLocation = Boolean(
    selectedEquipment?.location || selectedEquipment?.coordinates,
  );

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
        <FormField label="Name" required>
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Enter inventory name"
            placeholderTextColor={Colors.ui.textSecondary}
            value={name}
            onChangeText={setName}
          />
        </FormField>

        <FormField label="Department" required>
          <FormSelector
            value={selectedDepartment?.name}
            placeholder="Select department"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() =>
              router.push(
                id
                  ? `/inventory/${id}/select-department`
                  : "/inventory/new/select-department",
              )
            }
            onClear={() => setSelectedDepartment(null)}
          />
        </FormField>

        <FormField label="Category" required>
          <FormSelector
            value={selectedCategory?.name}
            placeholder="Select category"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() =>
              router.push(
                id
                  ? `/inventory/${id}/select-category`
                  : "/inventory/new/select-category",
              )
            }
            onClear={() => setSelectedCategory(null)}
          />
        </FormField>

        <FormField label="Quantity On Hand">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="0"
            placeholderTextColor={Colors.ui.textSecondary}
            keyboardType="number-pad"
            value={String(quantityOnHand)}
            onChangeText={(val) => setQuantityOnHand(parseInt(val, 10) || 0)}
            selectTextOnFocus
          />
        </FormField>

        <View style={styles.halfRow}>
          <View style={styles.halfItem}>
            <FormField label="Min Threshold">
              <TextInput
                style={[
                  styles.textInput,
                  {
                    borderColor: Colors.ui.border,
                    color: Colors.ui.text,
                    backgroundColor: Colors.ui.card,
                  },
                ]}
                placeholder="0"
                placeholderTextColor={Colors.ui.textSecondary}
                keyboardType="number-pad"
                value={String(minThreshold)}
                onChangeText={(val) => setMinThreshold(parseInt(val, 10) || 0)}
                selectTextOnFocus
              />
            </FormField>
          </View>
          <View style={styles.halfItem}>
            <FormField label="Max On Hand">
              <TextInput
                style={[
                  styles.textInput,
                  {
                    borderColor: Colors.ui.border,
                    color: Colors.ui.text,
                    backgroundColor: Colors.ui.card,
                  },
                ]}
                placeholder="0"
                placeholderTextColor={Colors.ui.textSecondary}
                keyboardType="number-pad"
                value={String(maxQuantityOnHand)}
                onChangeText={(val) =>
                  setMaxQuantityOnHand(parseInt(val, 10) || 0)
                }
                selectTextOnFocus
              />
            </FormField>
          </View>
        </View>

        <FormField label="Unit">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="e.g., Box, Each, Pack"
            placeholderTextColor={Colors.ui.textSecondary}
            value={unit}
            onChangeText={setUnit}
          />
        </FormField>

        <FormField label="Cost Per Unit">
          <TextInput
            keyboardType="decimal-pad" // Use decimal-pad for better UX on iOS/Android
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="$0.00"
            placeholderTextColor={Colors.ui.textSecondary}
            value={costInput}
            onChangeText={(val) => {
              const cleaned = val.replace(/[^0-9.]/g, "");
              setCostInput(cleaned);
              const numericValue = parseFloat(cleaned);
              setCostPerUnit(isNaN(numericValue) ? 0 : numericValue);
            }}
            onBlur={() => {
              if (costPerUnit > 0) {
                setCostInput(costPerUnit.toFixed(2));
              }
            }}
          />
        </FormField>

        <FormField label="Internal ID">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="Enter internal ID"
            placeholderTextColor={Colors.ui.textSecondary}
            value={internalId}
            onChangeText={setInternalId}
          />
        </FormField>

        <FormField label="Physical Location">
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: Colors.ui.border,
                color: Colors.ui.text,
                backgroundColor: Colors.ui.card,
              },
            ]}
            placeholder="e.g., A-8, Shelf B-12"
            placeholderTextColor={Colors.ui.textSecondary}
            value={physicalLocation}
            onChangeText={setPhysicalLocation}
          />
        </FormField>

        <FormField label="Supplier">
          <FormSelector
            value={selectedSupplier?.name}
            placeholder="Select supplier"
            style={{
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.border,
            }}
            onPress={() =>
              router.push(
                id
                  ? `/inventory/${id}/select-supplier`
                  : "/inventory/new/select-supplier",
              )
            }
            onClear={() => setSelectedSupplier(null)}
          />
        </FormField>

        {!id && (
          <FormField label="Equipment">
            <FormSelector
              value={selectedEquipment?.name}
              placeholder="Select equipment"
              style={{
                backgroundColor: Colors.ui.card,
                borderColor: Colors.ui.border,
              }}
              onPress={() => router.push("/inventory/new/select-equipment")}
              onClear={() => setSelectedEquipment(null)}
            />
          </FormField>
        )}

        {!id && (
          <FormField label="Attachments">
            <PinAttachments
              noContainer
              media={media}
              onUploadComplete={(newMedia) => addMedia(newMedia)}
              onUploadingChange={setIsUploading}
              onRemove={(removedMedia) => removeMedia(removedMedia)}
              skipConfirmation={true}
              showDocumentOption
            />
          </FormField>
        )}
      </KeyboardAwareScrollView>

      {!id ? (
        <FloatingActionButton
          onPress={
            hasEquipmentLocation ? handleCreateInventory : handleSelectLocation
          }
          disabled={!isFormValid}
          isLoading={isCreatingInventory}
          backgroundColor={Colors.green.primary}
          icon={
            <Feather
              name={hasEquipmentLocation ? "check" : "map-pin"}
              size={18}
              color="white"
            />
          }
          label={
            hasEquipmentLocation
              ? "Create Inventory"
              : "Select Inventory Location"
          }
        />
      ) : (
        <FloatingActionButton
          onPress={handleUpdateInventory}
          disabled={!isFormValid}
          backgroundColor={Colors.green.primary}
          icon={<Feather name="check" size={18} color="white" />}
          label="Update Inventory"
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  halfRow: {
    flexDirection: "row",
    gap: 12,
  },
  halfItem: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    marginBottom: Platform.OS === "ios" ? 0 : 24,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 120,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
