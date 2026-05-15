import React from "react";
import { StyleSheet, Text } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import SlidingToggleBase from "./SlidingToggleBase";

const OwnershipToggle = ({
  options = [],
  selectedValue,
  onValueChange,
  style = {},
  verticalPadding = 3,
  fontSize = 12,
}) => {
  const Colors = useThemeColors();

  return (
    <SlidingToggleBase
      options={options}
      selectedValue={selectedValue}
      onValueChange={onValueChange}
      verticalPadding={verticalPadding}
      style={style}
      renderLabel={(option, active) => (
        <>
          <Text
            style={[
              styles.label,
              { color: Colors.ui.textMuted, fontSize },
              active && { color: Colors.blue.medium },
            ]}
          >
            {option.label}
          </Text>
          {option.showCount && (
            <Text
              style={[
                styles.count,
                { color: Colors.ui.textMuted },
                active && { color: Colors.blue.medium },
              ]}
            >
              {option.count || 0}
            </Text>
          )}
        </>
      )}
    />
  );
};

const styles = StyleSheet.create({
  label: {
    fontWeight: "500",
  },
  count: {
    fontSize: 12,
    fontWeight: "500",
  },
});

export default OwnershipToggle;
