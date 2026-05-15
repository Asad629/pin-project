import { Feather } from "@expo/vector-icons";
import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { ConditionGrid } from "features/equipment";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "shared/components";
import { PageSheetModal } from "shared/components/ui";
import EquipmentCard from "src/features/equipment/components/EquipmentCard";
import { useThemeColors } from "src/hooks/useThemeColors";

interface LinkEquipmentConditionModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  onConfirm: (newCondition: EquipmentCondition | null) => void;
  equipment: Equipment | null;
  isLoading?: boolean;
}

const LinkEquipmentConditionModal = ({
  isVisible,
  onDismiss,
  onConfirm,
  equipment,
  isLoading = false,
}: LinkEquipmentConditionModalProps) => {
  const Colors = useThemeColors();
  const [selectedCondition, setSelectedCondition] =
    useState<EquipmentCondition>("GOOD");

  useEffect(() => {
    if (isVisible && equipment) {
      setSelectedCondition(equipment.condition);
    }
  }, [isVisible, equipment]);

  const hasConditionChanged = equipment
    ? selectedCondition !== equipment.condition
    : false;

  const handleLinkWithCondition = () => {
    onConfirm(hasConditionChanged ? selectedCondition : null);
  };

  const hasEquipmentLocation = !!(equipment?.locationId && equipment?.location);

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      onConfirm={handleLinkWithCondition}
      title="Link Equipment"
      showConfirmButton={false}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {hasEquipmentLocation && (
          <View
            style={[
              styles.locationNotice,
              {
                backgroundColor: Colors.iconBg.blue,
                borderColor: Colors.blue.medium + "20",
              },
            ]}
          >
            <Feather name="map-pin" size={16} color={Colors.blue.medium} />
            <Text
              style={[styles.locationNoticeText, { color: Colors.blue.medium }]}
            >
              Linking will update the pin's location to match this equipment's
              location.
            </Text>
          </View>
        )}

        {equipment && (
          <EquipmentCard equipment={equipment} onPress={() => {}} />
        )}

        <View style={styles.conditionSection}>
          <Text
            style={[styles.sectionLabel, { color: Colors.ui.textSecondary }]}
          >
            Update condition (optional)
          </Text>
          <ConditionGrid
            selectedCondition={selectedCondition}
            onConditionChange={setSelectedCondition}
            currentCondition={equipment?.condition}
          />
        </View>

        <PrimaryButton
          onButtonPress={handleLinkWithCondition}
          buttonText={hasConditionChanged ? "Update & Link" : "Link Equipment"}
          enabledColor={Colors.orange.medium}
          isLoading={isLoading}
          disabled={isLoading}
        />
      </ScrollView>
    </PageSheetModal>
  );
};

export default LinkEquipmentConditionModal;

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  conditionSection: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  locationNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  locationNoticeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
  },
});
