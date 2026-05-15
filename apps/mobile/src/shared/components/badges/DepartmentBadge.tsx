import type { Department } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";

interface DepartmentBadgeProps {
  department?: Department;
  style?: ViewStyle;
  textStyle?: TextStyle;
  iconSize?: number;
  showIcon?: boolean;
}

const DepartmentBadge = ({
  department,
  style,
  textStyle,
  iconSize = 12,
  showIcon = true,
}: DepartmentBadgeProps) => {
  if (!department) return null;

  return (
    <View style={[styles.badge, { backgroundColor: department.color }, style]}>
      {showIcon && (
        <DepartmentIcon
          department={department}
          containerSize={16}
          size={iconSize}
          showContainer={false}
        />
      )}
      <Text style={[styles.text, textStyle]} numberOfLines={1}>
        {department.name}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "500",
    color: "white",
  },
});

export default DepartmentBadge;
