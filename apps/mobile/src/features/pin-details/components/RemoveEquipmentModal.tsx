import { Feather } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import PrimaryButton from "shared/components/buttons/PrimaryButton";
import SecondaryButton from "shared/components/buttons/SecondaryButton";
import OptionCard from "shared/components/ui/OptionCard";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";

interface RemoveEquipmentModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  onConfirm: (scope: "this_instance" | "this_and_future") => void;
  pinDetails?: Pin | null;
  isLoading?: boolean;
}

const RemoveEquipmentModal = ({
  isVisible,
  onDismiss,
  onConfirm,
  pinDetails,
  isLoading = false,
}: RemoveEquipmentModalProps) => {
  const colors = useThemeColors();
  const [selectedScope, setSelectedScope] = useState<
    "this_instance" | "this_and_future"
  >("this_instance");

  useEffect(() => {
    if (isVisible) {
      setSelectedScope("this_instance");
    }
  }, [isVisible]);

  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const equipmentName = pinDetails?.equipment?.name || "equipment";

  const options = [
    {
      value: "this_instance" as const,
      icon: "calendar",
      title: "This instance only",
      description: `Remove ${equipmentName} from this occurrence. Future pins will still have the equipment linked.`,
    },
    {
      value: "this_and_future" as const,
      icon: "refresh-cw",
      title: "This and all future instances",
      description: `Remove ${equipmentName} from this and all upcoming occurrences.`,
    },
  ];

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      title="Remove Equipment"
      showConfirmButton={false}
    >
      <View style={dynamicStyles.contentContainer}>
        <View style={dynamicStyles.body}>
          <View style={dynamicStyles.headerContainer}>
            <View style={dynamicStyles.headerIconContainer}>
              <Feather name="tool" size={18} color={colors.red.medium} />
            </View>
            <Text style={dynamicStyles.subtitle}>
              Choose how to remove {equipmentName} from this recurring pin
            </Text>
          </View>

          <View style={styles.optionsContainer}>
            {options.map((option) => (
              <OptionCard
                key={option.value}
                icon={option.icon}
                iconLibrary="feather"
                iconColor={colors.red.medium}
                iconBackgroundColor={colors.red.lightest}
                title={option.title}
                description={option.description}
                onPress={() => setSelectedScope(option.value)}
                variant="selection"
                selected={selectedScope === option.value}
                disabled={isLoading}
                accessory="checkbox"
                style={dynamicStyles.optionCard}
                descriptionNumberOfLines={0}
              />
            ))}
          </View>

          <View style={dynamicStyles.infoContainer}>
            <Feather name="info" size={14} color={colors.gray.medium} />
            <Text style={dynamicStyles.infoText}>
              This will unlink the equipment from the selected pin(s). You can
              link it again later if needed.
            </Text>
          </View>
        </View>

        <View style={dynamicStyles.buttonContainer}>
          <SecondaryButton
            onButtonPress={onDismiss}
            buttonText="Cancel"
            style={styles.cancelButton}
            disabled={isLoading}
          />
          <PrimaryButton
            onButtonPress={() => onConfirm(selectedScope)}
            buttonText="Remove Equipment"
            style={styles.confirmButton}
            enabledColor={colors.red.medium}
            isLoading={isLoading}
            spinnerColor="white"
          />
        </View>
      </View>
    </PageSheetModal>
  );
};

export default RemoveEquipmentModal;

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    contentContainer: {
      flex: 1,
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 18,
    },
    body: {
      flex: 1,
    },
    headerContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.red.light,
      backgroundColor: colors.red.lightest,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    headerIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.red.lightest,
    },
    subtitle: {
      flex: 1,
      fontSize: 15,
      color: colors.gray.medium,
      lineHeight: 21,
    },
    optionCard: {
      borderColor: colors.ui.border,
      borderRadius: 14,
    },
    infoContainer: {
      marginTop: 14,
      marginBottom: 18,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      borderRadius: 12,
      backgroundColor: colors.ui.card,
      borderWidth: 1,
      borderColor: colors.ui.separator,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    infoText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 18,
      color: colors.ui.textSecondary,
    },
    buttonContainer: {
      flexDirection: "row",
      gap: 10,
      paddingTop: 16,
      marginTop: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.ui.separator,
    },
  });

const styles = StyleSheet.create({
  optionsContainer: {
    gap: 12,
    marginTop: 14,
  },
  cancelButton: {
    flex: 1,
  },
  confirmButton: {
    flex: 1,
  },
});
