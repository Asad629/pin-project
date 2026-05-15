import React from "react";
import { StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InfoRowProps {
  label: string;
  value: string;
  showBorder?: boolean;
  labelStyle?: TextStyle;
  valueStyle?: TextStyle;
  containerStyle?: ViewStyle;
  layout?: "row" | "column";
}

const InfoRow = ({
  label,
  value,
  showBorder = false,
  labelStyle,
  valueStyle,
  containerStyle,
  layout = "column",
}: InfoRowProps) => {
  const Colors = useThemeColors();
  const isRowLayout = layout === "row";

  return (
    <View
      style={[
        isRowLayout ? styles.infoRowHorizontal : styles.infoRowVertical,
        showBorder && [styles.borderTop, { borderTopColor: Colors.ui.border }],
        containerStyle,
      ]}
    >
      <Text
        style={[
          isRowLayout ? styles.infoLabelRow : styles.infoLabelColumn,
          {
            color: isRowLayout ? Colors.ui.textSecondary : Colors.ui.textMuted,
          },
          labelStyle,
        ]}
      >
        {label}
      </Text>
      <Text
        selectable={true}
        style={[
          isRowLayout ? styles.infoValueRow : styles.infoValueColumn,
          {
            color: isRowLayout ? Colors.ui.textMuted : Colors.ui.textSecondary,
          },
          valueStyle,
        ]}
      >
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  infoRowHorizontal: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 30,
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  infoRowVertical: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  borderTop: {
    borderTopWidth: 0.5,
  },
  infoLabelRow: {
    fontSize: 15,
    fontWeight: "400",
  },
  infoValueRow: {
    fontSize: 15,
    fontWeight: "400",
    flex: 1,
    textAlign: "right",
  },
  infoLabelColumn: {
    fontSize: 15,
    fontWeight: "400",
    marginBottom: 8,
  },
  infoValueColumn: {
    fontSize: 15,
    fontWeight: "400",
  },
});

export default InfoRow;
