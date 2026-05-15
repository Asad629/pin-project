import { Feather } from "@expo/vector-icons";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { ConditionGrid } from "features/equipment";
import React, { useLayoutEffect, useState } from "react";
import { Platform, StyleSheet, Text, TextInput } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import { FloatingActionButton } from "shared/components/ui";
import { toast } from "sonner-native";
import { getConditionLabel } from "src/features/equipment/utils/equipmentCondition";
import { useEquipmentDetails } from "src/hooks/equipment";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

export default function ChangeConditionScreen() {
  const Colors = useThemeColors();
  const { id: equipmentId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { equipment, isLoading, updateCondition, isUpdatingCondition } =
    useEquipmentDetails(equipmentId);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
      headerStyle: { backgroundColor: Colors.ui.background },
    });
  }, [navigation, Colors]);

  const [selectedCondition, setSelectedCondition] =
    useState<EquipmentCondition>(equipment?.condition || "GOOD");
  const [notes, setNotes] = useState("");

  const hasChanged = selectedCondition !== equipment?.condition;

  const handleSubmit = async () => {
    if (!hasChanged) return;

    try {
      await updateCondition({
        condition: selectedCondition,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });

      mixpanel.track("Equipment Condition Changed", {
        equipmentId,
        oldCondition: equipment?.condition,
        newCondition: selectedCondition,
        hasNotes: !!notes.trim(),
      });

      toast.success(
        `Condition updated to ${getConditionLabel(selectedCondition)}`,
      );
      router.back();
    } catch (error) {
      console.error("Error updating condition:", error);
      toast.error("Failed to update condition");
    }
  };

  if (isLoading || !equipment) {
    return null;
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
        <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
          Condition
        </Text>
        <ConditionGrid
          selectedCondition={selectedCondition}
          onConditionChange={setSelectedCondition}
        />

        <Text
          style={[
            styles.label,
            styles.notesLabel,
            { color: Colors.ui.textSecondary },
          ]}
        >
          Notes (optional)
        </Text>
        <TextInput
          style={[
            styles.notesInput,
            {
              borderColor: Colors.ui.border,
              color: Colors.ui.text,
              backgroundColor: Colors.ui.separator,
            },
          ]}
          placeholder="What happened? Why is the condition changing?"
          placeholderTextColor={Colors.ui.textSecondary}
          value={notes}
          onChangeText={setNotes}
          multiline
          textAlignVertical="top"
        />
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={handleSubmit}
        disabled={!hasChanged || isUpdatingCondition}
        isLoading={isUpdatingCondition}
        backgroundColor={Colors.orange.medium}
        icon={<Feather name="check" size={18} color="white" />}
        label="Update Condition"
      />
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
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  notesLabel: {
    marginTop: 24,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    minHeight: 120,
  },
});
