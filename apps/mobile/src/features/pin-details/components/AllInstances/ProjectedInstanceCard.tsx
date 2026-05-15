import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useThemeColors } from "src/hooks/useThemeColors";
import sharedStyles from "./instanceCardStyles";

interface ProjectedInstanceCardProps {
  projection: { date: Date; dueDate: Date };
  hideTime?: boolean;
  isHourly?: boolean;
}

const ProjectedInstanceCard = ({
  projection,
  hideTime = false,
  isHourly = false,
}: ProjectedInstanceCardProps) => {
  const themeColors = useThemeColors();
  const dateStr = isHourly
    ? dayjs(projection.date).format("MMM D, YYYY [at] h:mm A")
    : dayjs(projection.date).format("MMM D, YYYY");

  const dueDateStr = hideTime
    ? dayjs(projection.dueDate).format("MMM D, YYYY")
    : dayjs(projection.dueDate).format("MMM D, YYYY [at] h:mm A");

  return (
    <View
      style={[
        sharedStyles.instanceItem,
        styles.projectedInstance,
        {
          backgroundColor: themeColors.ui.card,
          borderColor: themeColors.ui.border,
        },
      ]}
    >
      <View
        style={[
          sharedStyles.iconCircle,
          { backgroundColor: themeColors.gray.medium },
        ]}
      >
        <Feather name="clock" size={20} color="white" />
      </View>
      <View style={sharedStyles.instanceContent}>
        <View style={sharedStyles.instanceHeader}>
          <Text
            style={[
              sharedStyles.instanceDate,
              { opacity: 0.7, color: themeColors.ui.text },
            ]}
          >
            {dateStr}
          </Text>
        </View>
        <Text
          style={[
            sharedStyles.instanceStatus,
            { opacity: 0.7, color: themeColors.ui.textSecondary },
          ]}
        >
          Due {dueDateStr}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  projectedInstance: {
    borderStyle: "dashed",
    borderWidth: 1,
  },
});

export default ProjectedInstanceCard;
