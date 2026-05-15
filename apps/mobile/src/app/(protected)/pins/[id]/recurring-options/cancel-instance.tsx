import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { BottomButtonBar, SelectableOption } from "shared/components/ui";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

type CancellationReason =
  | "equipment_unavailable"
  | "weather_conditions"
  | "no_access"
  | "staffing_shortage"
  | "already_completed"
  | "other";

const CANCELLATION_REASONS = [
  { value: "equipment_unavailable", label: "Equipment unavailable" },
  { value: "weather_conditions", label: "Weather conditions" },
  { value: "no_access", label: "No access to location" },
  { value: "staffing_shortage", label: "Staffing shortage" },
  { value: "already_completed", label: "Already completed recently" },
  { value: "other", label: "Other" },
] as const;

const CancelInstanceScreen = () => {
  const router = useRouter();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const {
    pin: pinDetails,
    cancelInstance,
    isCancellingInstance,
  } = usePinDetails(pinId);
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const scrollViewRef = useRef<ScrollView>(null);
  const customReasonInputRef = useRef<TextInput>(null);
  const [selectedReason, setSelectedReason] = useState<CancellationReason>(
    "equipment_unavailable",
  );
  const [customReason, setCustomReason] = useState("");

  useEffect(() => {
    setSelectedReason("equipment_unavailable");
    setCustomReason("");
  }, []);

  const handleCancelInstance = async () => {
    try {
      const reasonMap: Record<CancellationReason, string> = {
        equipment_unavailable: "Equipment unavailable",
        weather_conditions: "Weather conditions",
        no_access: "No access to location",
        staffing_shortage: "Staffing shortage",
        already_completed: "Already completed recently",
        other: customReason,
      };

      const reason = reasonMap[selectedReason];
      await cancelInstance({ pinId, reason });

      mixpanel.track("Recurring Pin Action", {
        action: "Instance Cancelled",
        reason: selectedReason,
      });

      toast.success("Instance cancelled successfully");

      router.back();
    } catch {
      toast.error("Failed to cancel instance. Please try again.");
    }
  };

  const handleReasonSelect = (reason: CancellationReason) => {
    setSelectedReason(reason);

    if (reason === "other") {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 300);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 500);
      setTimeout(() => {
        customReasonInputRef.current?.focus();
      }, 200);
    }
  };

  const formatInstanceInfo = () => {
    if (!pinDetails) return "";

    const date = dayjs(pinDetails?.dueDateTime).format("MMMM D, YYYY");
    const location = pinDetails?.location?.name || "Unknown location";

    return `Due: ${date} • ${location}`;
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 20}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={() => {
            Keyboard.dismiss();
          }}
        >
          <View style={dynamicStyles.warningBox}>
            <Feather name="alert-circle" size={20} color={colors.red.medium} />
            <View style={styles.warningTextContainer}>
              <Text style={dynamicStyles.warningTitle}>
                You're about to cancel:
              </Text>
              <Text style={dynamicStyles.warningSubtitle}>
                {formatInstanceInfo()}
              </Text>
            </View>
          </View>

          <Text style={dynamicStyles.reasonLabel}>Reason for canceling</Text>

          <View style={styles.optionsContainer}>
            {CANCELLATION_REASONS.map((reason) => (
              <SelectableOption
                key={reason.value}
                label={reason.label}
                selected={selectedReason === reason.value}
                onPress={() => handleReasonSelect(reason.value)}
                style={dynamicStyles.optionCard}
                checkedColor={colors.red.medium}
              />
            ))}
          </View>

          {selectedReason === "other" && (
            <View style={styles.customReasonContainer}>
              <TextInput
                ref={customReasonInputRef}
                style={dynamicStyles.customReasonInput}
                value={customReason}
                onChangeText={setCustomReason}
                placeholder="Please specify..."
                placeholderTextColor={colors.gray.medium}
                returnKeyType="done"
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomButtonBar
        onCancel={() => router.back()}
        onConfirm={handleCancelInstance}
        confirmText="Cancel Instance"
        isLoading={isCancellingInstance}
        variant="destructive"
      />
    </View>
  );
};

export default CancelInstanceScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  warningTextContainer: {
    flex: 1,
    gap: 2,
  },
  optionsContainer: {
    gap: 10,
  },
  customReasonContainer: {
    marginTop: 12,
    marginBottom: 24,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    warningBox: {
      flexDirection: "row",
      backgroundColor: colors.red.lightest,
      borderRadius: 10,
      padding: 12,
      marginBottom: 24,
      gap: 10,
    },
    warningTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.red.medium,
    },
    warningSubtitle: {
      fontSize: 14,
      color: colors.gray.darkest,
    },
    reasonLabel: {
      fontSize: 14,
      fontWeight: "500",
      color: colors.gray.medium,
      marginBottom: 8,
    },
    optionCard: {
      padding: 16,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.gray.divider,
      backgroundColor: "white",
    },
    customReasonInput: {
      borderWidth: 1,
      borderColor: colors.gray.divider,
      borderRadius: 10,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      color: colors.gray.darkest,
      height: 48,
    },
  });
