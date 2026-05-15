import { Feather } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import PrimaryButton from "shared/components/buttons/PrimaryButton";
import SecondaryButton from "shared/components/buttons/SecondaryButton";
import OptionCard from "shared/components/ui/OptionCard";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";

export type UpdateScope = "this_instance" | "this_and_future";

export interface ScopeOption {
  value: UpdateScope;
  title: string;
  description: string;
}

interface RecurringScopeModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (scope: UpdateScope) => void;
  title: string;
  subtitle: string;
  contextTitle?: string;
  contextDescription?: string;
  options: ScopeOption[];
  infoText?: string;
  confirmButtonText: string;
  confirmButtonColor?: string;
  isLoading?: boolean;
  defaultScope?: UpdateScope;
}

const RecurringScopeModal = ({
  visible,
  onCancel,
  onConfirm,
  title,
  subtitle,
  contextTitle,
  contextDescription,
  options,
  infoText,
  confirmButtonText,
  confirmButtonColor,
  isLoading = false,
  defaultScope = "this_instance",
}: RecurringScopeModalProps) => {
  const colors = useThemeColors();
  const [selectedScope, setSelectedScope] = useState<UpdateScope>(defaultScope);

  const resolvedConfirmColor = confirmButtonColor ?? colors.blue.medium;

  useEffect(() => {
    if (visible) {
      setSelectedScope(defaultScope);
    }
  }, [visible, defaultScope]);

  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const getOptionCardIcon = (
    scope: UpdateScope,
  ): { icon: string; iconLibrary?: "feather" } => {
    if (scope === "this_and_future") {
      return { icon: "refresh-cw", iconLibrary: "feather" };
    }
    return { icon: "calendar", iconLibrary: "feather" };
  };

  return (
    <PageSheetModal
      visible={visible}
      onClose={onCancel}
      title={title}
      showConfirmButton={false}
    >
      <View style={dynamicStyles.contentContainer}>
        <View style={dynamicStyles.body}>
          <View style={dynamicStyles.headerContainer}>
            <View style={dynamicStyles.headerIconContainer}>
              <Feather name="repeat" size={18} color={colors.blue.medium} />
            </View>
            <Text style={dynamicStyles.subtitle}>{subtitle}</Text>
          </View>

          {(contextTitle || contextDescription) && (
            <View style={dynamicStyles.contextContainer}>
              {contextTitle ? (
                <Text style={dynamicStyles.contextTitle}>{contextTitle}</Text>
              ) : null}
              {contextDescription ? (
                <Text style={dynamicStyles.contextDescription}>
                  {contextDescription}
                </Text>
              ) : null}
            </View>
          )}

          <View style={styles.optionsContainer}>
            {options.map((option) => {
              const optionCardIcon = getOptionCardIcon(option.value);

              return (
                <OptionCard
                  key={option.value}
                  icon={optionCardIcon.icon}
                  iconLibrary={optionCardIcon.iconLibrary}
                  iconColor={colors.blue.medium}
                  iconBackgroundColor={colors.blue.lightest}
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
              );
            })}
          </View>

          {infoText && (
            <View style={dynamicStyles.infoContainer}>
              <Feather name="info" size={14} color={colors.gray.medium} />
              <Text style={dynamicStyles.infoText}>{infoText}</Text>
            </View>
          )}
        </View>

        <View style={dynamicStyles.buttonContainer}>
          <SecondaryButton
            onButtonPress={onCancel}
            buttonText="Cancel"
            style={styles.cancelButton}
            disabled={isLoading}
          />
          <PrimaryButton
            onButtonPress={() => onConfirm(selectedScope)}
            buttonText={confirmButtonText}
            style={styles.confirmButton}
            enabledColor={resolvedConfirmColor}
            isLoading={isLoading}
            spinnerColor="white"
          />
        </View>
      </View>
    </PageSheetModal>
  );
};

export default RecurringScopeModal;

export const getEditScopeOptions = (instanceDate: string): ScopeOption[] => [
  {
    value: "this_instance",
    title: "Only this instance",
    description: `Changes apply only to ${instanceDate}`,
  },
  {
    value: "this_and_future",
    title: "This and all future instances",
    description: `Changes apply to ${instanceDate} and all future occurrences`,
  },
];

export const getFollowScopeOptions = (
  isFollowing: boolean,
  instanceDate: string,
): ScopeOption[] => {
  const action = isFollowing ? "Unfollow" : "Follow";
  return [
    {
      value: "this_instance",
      title: `${action} this instance only`,
      description: isFollowing
        ? `Stop receiving notifications for the ${instanceDate} instance only`
        : `Only receive notifications for the ${instanceDate} instance`,
    },
    {
      value: "this_and_future",
      title: `${action} entire series`,
      description: isFollowing
        ? "Stop receiving notifications for this and all future instances"
        : "Receive notifications for this and all future instances",
    },
  ];
};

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
      borderColor: colors.blue.light,
      backgroundColor: colors.blue.lightest,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    headerIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.blue.lightest,
    },
    subtitle: {
      flex: 1,
      fontSize: 15,
      color: colors.gray.medium,
      lineHeight: 21,
    },
    contextContainer: {
      marginTop: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.ui.separator,
      backgroundColor: colors.ui.card,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 4,
    },
    contextTitle: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.ui.text,
    },
    contextDescription: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.ui.textSecondary,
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
