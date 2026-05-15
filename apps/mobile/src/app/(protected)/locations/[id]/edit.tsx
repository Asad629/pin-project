import { Feather } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { FormField } from "features/equipment";
import BuildingSelectorModal from "features/equipment/location-details/BuildingSelectorModal";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  KeyboardAwareScrollView,
  KeyboardToolbar,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Spinner } from "shared/components";
import { FloatingActionButton } from "shared/components/ui";
import { toast } from "sonner-native";
import { useLocationFilterOptions } from "src/hooks/locations";
import useLocationDetails from "src/hooks/locations/useLocationDetails";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { getLevelNames } from "src/utils/levels";

export default function EditLocationScreen() {
  const { id: locationId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const Colors = useThemeColors();
  const levels = useLevels();
  const {
    data: location,
    isLoading,
    updateLocation,
  } = useLocationDetails(locationId);
  const { data: filterOptions } = useLocationFilterOptions();
  const insets = useSafeAreaInsets();

  const [building, setBuilding] = useState("");
  const [showBuildingModal, setShowBuildingModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (location) {
      setBuilding(location.building || "");
    }
  }, [location]);

  const hasChanges = () => {
    if (!location) return false;
    return building !== location.building;
  };

  const handleUpdateLocation = async () => {
    try {
      setIsUpdating(true);

      const updateData = {
        building: building || null,
      };

      await updateLocation(updateData);

      router.back();
      toast.success("Location updated successfully");
    } catch (error) {
      console.error("Error updating location:", error);
      toast.error("Failed to update location");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <Spinner />;
  }

  if (!location) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: Colors.ui.textSecondary }]}>
          Location not found
        </Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Edit Location" }} />
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <KeyboardAwareScrollView
          contentInsetAdjustmentBehavior="automatic"
          style={[styles.scrollView, { backgroundColor: Colors.ui.background }]}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          bottomOffset={150}
          showsVerticalScrollIndicator={false}
        >
          <FormField label="Location Name" readOnly>
            <Text
              style={[styles.readOnlyText, { color: Colors.ui.textSecondary }]}
            >
              {location.name}
            </Text>
          </FormField>

          <FormField label="Levels" readOnly>
            <Text
              style={[styles.readOnlyText, { color: Colors.ui.textSecondary }]}
            >
              {location.levelIds && location.levelIds.length > 0
                ? getLevelNames(location.levelIds, levels).join(", ")
                : "No levels assigned"}
            </Text>
          </FormField>

          {(filterOptions?.buildings ?? []).length > 0 && (
            <FormField label="Building">
              <TouchableOpacity
                style={[
                  styles.textInput,
                  {
                    borderColor: Colors.ui.border,
                    backgroundColor: Colors.ui.separator,
                  },
                ]}
                onPress={() => setShowBuildingModal(true)}
              >
                <Text
                  style={[
                    styles.selectorText,
                    { color: Colors.ui.text },
                    !building && [
                      styles.placeholderText,
                      { color: Colors.ui.textSecondary },
                    ],
                  ]}
                >
                  {building || "Select building"}
                </Text>
              </TouchableOpacity>
            </FormField>
          )}
        </KeyboardAwareScrollView>

        <FloatingActionButton
          onPress={handleUpdateLocation}
          disabled={isUpdating || !hasChanges()}
          isLoading={isUpdating}
          backgroundColor={Colors.blue.medium}
          icon={<Feather name="check" size={18} color="white" />}
          label="Update Location"
        />

        <KeyboardToolbar insets={{ left: insets.left, right: insets.right }} />
      </View>

      <BuildingSelectorModal
        visible={showBuildingModal}
        onClose={() => setShowBuildingModal(false)}
        onSelect={(value) => {
          setBuilding(value);
        }}
        selectedBuilding={building}
        buildings={filterOptions?.buildings ?? []}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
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
  selectorText: {
    fontSize: 15,
  },
  placeholderText: {},
});
