import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

import SlidingToggleBase from "../Toggles/SlidingToggleBase";

import type { TimeInput } from "shared/utils/timeUtils";

interface TimeInputSectionProps {
  value: TimeInput;
  onChange: (time: TimeInput) => void;
  label?: string;
}

type TimeUnit = "minutes" | "hours";

const TimeInputSection = ({
  value,
  onChange,
  label,
}: TimeInputSectionProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [selectedUnit, setSelectedUnit] = useState<TimeUnit>("minutes");
  const initialTotalMinutes = value.hours * 60 + value.minutes;
  const initialValue =
    selectedUnit === "minutes"
      ? initialTotalMinutes
      : Math.floor(initialTotalMinutes / 60);
  const [inputValue, setInputValue] = useState(
    initialValue ? String(initialValue) : "",
  );

  const handleValueChange = (text: string) => {
    setInputValue(text);
    const numericValue = text === "" ? 0 : parseInt(text, 10) || 0;

    if (selectedUnit === "minutes") {
      const hours = Math.floor(numericValue / 60);
      const minutes = numericValue % 60;
      onChange({ hours, minutes });
    } else {
      const totalMinutes = numericValue * 60;
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      onChange({ hours, minutes });
    }
  };

  const handleUnitChange = (unit: TimeUnit) => {
    setSelectedUnit(unit);
    const numericValue = inputValue === "" ? 0 : parseInt(inputValue, 10) || 0;

    if (unit === "minutes") {
      const hours = Math.floor(numericValue / 60);
      const minutes = numericValue % 60;
      onChange({ hours, minutes });
    } else {
      const totalMinutes = numericValue * 60;
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      onChange({ hours, minutes });
    }
  };

  const unitOptions = [
    { value: "minutes", label: "Minutes" },
    { value: "hours", label: "Hours" },
  ];

  const renderLabel = (
    option: { value: string; label: string },
    active: boolean,
  ) => (
    <Text
      style={[
        dynamicStyles.toggleLabel,
        active && dynamicStyles.activeToggleLabel,
      ]}
    >
      {option.label}
    </Text>
  );

  return (
    <View style={styles.container}>
      {!!label && <Text style={dynamicStyles.sectionLabel}>{label}</Text>}
      <View style={styles.controlsRow}>
        <TextInput
          style={dynamicStyles.timeInput}
          value={inputValue}
          onChangeText={handleValueChange}
          placeholder="0"
          placeholderTextColor={colors.gray.light}
          keyboardType="number-pad"
          selectTextOnFocus
        />

        <SlidingToggleBase
          options={unitOptions}
          selectedValue={selectedUnit}
          onValueChange={handleUnitChange}
          renderLabel={renderLabel}
          style={styles.toggle}
          verticalPadding={12}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
  },
  toggle: {
    minWidth: 160,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    sectionLabel: {
      fontSize: 14,
      fontWeight: "500",
      color: colors.gray.medium,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    timeInput: {
      fontSize: 36,
      fontWeight: "500",
      color: colors.gray.darkest,
      textAlign: "center",
      minWidth: 120,
      borderRadius: 10,
      borderBottomWidth: 1,
      borderColor: colors.gray.light,
    },
    toggleLabel: {
      fontSize: 14,
      fontWeight: "500",
      color: colors.gray.medium,
    },
    activeToggleLabel: {
      color: colors.gray.darkest,
    },
  });

export default TimeInputSection;
