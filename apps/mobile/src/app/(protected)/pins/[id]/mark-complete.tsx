import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { usePreventRemove } from "@react-navigation/native";
import {
  Stack,
  useLocalSearchParams,
  useNavigation,
  useRouter,
} from "expo-router";
import { ConditionGrid, EquipmentCard } from "features/equipment";
import { usePinDetails } from "hooks";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import type { ColorPalette } from "shared/colors";
import { discardAlert } from "shared/components/alerts";
import TimeInputSection from "shared/components/forms/TimeInputSection";
import { PinAttachments } from "shared/components/Images";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import FloatingActionButton from "shared/components/ui/FloatingActionButton";
import type { TimeInput } from "shared/utils/timeUtils";
import { getTotalMinutes } from "shared/utils/timeUtils";
import { toast } from "sonner-native";
import { getConditionLabel } from "src/features/equipment/utils/equipmentCondition";
import useEquipmentDetails from "src/hooks/equipment/useEquipmentDetails";
import { useThemeColors } from "src/hooks/useThemeColors";

const CHAR_LIMIT = 500;
const MAX_IMAGES = 3;

const MarkCompleteScreen = () => {
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { resolve, pin } = usePinDetails(pinId);
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const equipment = pin?.equipment ?? null;
  const { updateCondition } = useEquipmentDetails(equipment?.id);

  const [isLoading, setIsLoading] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [uploadedMedia, setUploadedMedia] = useState<Media[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeInput, setTimeInput] = useState<TimeInput>({
    hours: 0,
    minutes: 0,
  });
  const [selectedCondition, setSelectedCondition] =
    useState<EquipmentCondition | null>(null);

  const effectiveCondition = selectedCondition ?? equipment?.condition ?? null;
  const hasConditionChanged =
    equipment && effectiveCondition
      ? effectiveCondition !== equipment.condition
      : false;

  const isCharLimitExceeded = noteText.length > CHAR_LIMIT;
  const remainingChars = Math.max(0, CHAR_LIMIT - noteText.length);
  const hasTimeInput = timeInput.hours > 0 || timeInput.minutes > 0;
  const hasChanges =
    (noteText.trim().length > 0 ||
      uploadedMedia.length > 0 ||
      hasTimeInput ||
      hasConditionChanged) &&
    !isSubmitted;

  usePreventRemove(hasChanges, ({ data }) => {
    discardAlert(async () => {
      setNoteText("");
      setUploadedMedia([]);
      setTimeInput({ hours: 0, minutes: 0 });
      setSelectedCondition(null);
      if (data?.action) {
        navigation.dispatch(data.action);
      }
    });
  });

  const handleSubmit = async () => {
    setIsLoading(true);
    setIsSubmitted(true);
    try {
      if (hasConditionChanged && equipment && effectiveCondition) {
        await updateCondition({ condition: effectiveCondition });
      }

      const timeSpentMinutes = getTotalMinutes(
        timeInput.hours,
        timeInput.minutes,
      );
      const mediaIds = uploadedMedia.map((m) => m.id);
      await resolve({
        pinId,
        noteContent: noteText.trim(),
        mediaIds,
        timeSpentMinutes: timeSpentMinutes || undefined,
      });

      toast.success(
        hasConditionChanged
          ? `Completed — equipment updated to ${getConditionLabel(effectiveCondition!)}`
          : "Marked as completed",
      );

      router.back();
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      setIsSubmitted(false);
    } finally {
      setIsLoading(false);
    }
  };

  const isSubmitDisabled =
    isCharLimitExceeded ||
    isUploading ||
    timeInput.hours < 0 ||
    timeInput.minutes < 0;

  return (
    <>
      <Stack.Screen options={{ headerTitle: pin?.title }} />

      <KeyboardAwareScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={80}
      >
        <CollapsibleSection title="Notes" defaultCollapsed={false}>
          <TextInput
            multiline
            placeholder="Add notes..."
            value={noteText}
            onChangeText={setNoteText}
            style={dynamicStyles.inputStyle}
          />
          {!isCharLimitExceeded && (
            <View style={styles.charCounterContainer}>
              <Text style={dynamicStyles.charCounter}>
                {remainingChars} characters remaining
              </Text>
            </View>
          )}
        </CollapsibleSection>

        <CollapsibleSection title="Time to complete" defaultCollapsed={false}>
          <TimeInputSection value={timeInput} onChange={setTimeInput} />
        </CollapsibleSection>

        <PinAttachments
          media={uploadedMedia}
          skipConfirmation={true}
          maxFiles={MAX_IMAGES}
          onUploadComplete={(newMedia) => {
            setUploadedMedia((prev) => [...newMedia, ...prev]);
          }}
          onRemove={(removedMedia) => {
            setUploadedMedia((prev) =>
              prev.filter((m) => m.id !== removedMedia.id),
            );
          }}
          onUploadingChange={setIsUploading}
        />

        {equipment && (
          <CollapsibleSection
            title="Equipment condition"
            defaultCollapsed={false}
          >
            <View style={styles.equipmentSection}>
              <EquipmentCard equipment={equipment} onPress={() => {}} />
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.ui.textSecondary },
                ]}
              >
                Update condition (optional)
              </Text>
              <ConditionGrid
                selectedCondition={effectiveCondition!}
                onConditionChange={setSelectedCondition}
                currentCondition={equipment.condition}
              />
            </View>
          </CollapsibleSection>
        )}
      </KeyboardAwareScrollView>

      <FloatingActionButton
        onPress={handleSubmit}
        isLoading={isLoading}
        disabled={isSubmitDisabled}
        backgroundColor={colors.green.markComplete}
        icon={<Feather name="check-circle" size={18} color="white" />}
        label={hasConditionChanged ? "Complete & Update" : "Mark complete"}
      />
    </>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
    gap: 24,
  },
  charCounterContainer: {
    marginTop: 8,
    alignItems: "flex-end",
  },
  equipmentSection: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    inputStyle: {
      minHeight: 90,
      textAlignVertical: "top",
      fontSize: 16,
      lineHeight: 22,
      color: colors.gray.darkest,
    },
    charCounter: {
      fontSize: 12,
      color: colors.gray.medium,
    },
  });

export default MarkCompleteScreen;
