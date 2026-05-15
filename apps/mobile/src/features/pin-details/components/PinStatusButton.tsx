import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Spinner } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";

interface PinStatus {
  color: string;
  icon: string;
  label: string;
  textColor: string;
}

interface PinStatusButtonProps {
  selectedStatus?: PinStatus;
  disabled?: boolean;
  isLoading?: boolean;
}

const PinStatusButton = ({
  selectedStatus,
  disabled,
  isLoading,
}: PinStatusButtonProps) => {
  const Colors = useThemeColors();

  return (
    <View
      style={[styles.pressable, { backgroundColor: selectedStatus?.color }]}
    >
      {isLoading ? (
        <View style={styles.spinnerContainer}>
          <Spinner size="small" color={selectedStatus?.textColor} />
        </View>
      ) : (
        <>
          <Feather
            name={selectedStatus?.icon as any}
            size={18}
            color={selectedStatus?.textColor}
          />
          <View style={styles.textContainer}>
            <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
              {selectedStatus?.label}
            </Text>
            {!disabled && (
              <Feather
                name="chevron-down"
                size={16}
                color={Colors.ui.textSecondary}
              />
            )}
          </View>
        </>
      )}
    </View>
  );
};

export default PinStatusButton;

const styles = StyleSheet.create({
  pressable: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  spinnerContainer: {
    width: 60,
    alignItems: "center",
  },
  textContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  text: {
    marginLeft: 8,
    fontWeight: "500",
    fontSize: 12,
  },
});
