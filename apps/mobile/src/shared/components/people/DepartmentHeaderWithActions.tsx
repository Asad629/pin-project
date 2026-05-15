import { Feather } from "@expo/vector-icons";
import type { Department, User } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import { useThemeColors } from "src/hooks/useThemeColors";

export type DepartmentAction = "all" | "none";

interface DepartmentHeaderWithActionsProps {
  department: Department;
  users: User[];
  selectedUserIds: Set<string>;
  onSelectionChange: (action: DepartmentAction) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const DepartmentHeaderWithActions = ({
  department,
  users,
  selectedUserIds,
  onSelectionChange,
  isCollapsed = false,
  onToggleCollapse,
}: DepartmentHeaderWithActionsProps) => {
  const Colors = useThemeColors();

  const { totalCount, selectedCount } = useMemo(() => {
    const total = users.length;
    const selected = users.filter((u) => selectedUserIds.has(u.id)).length;
    return { totalCount: total, selectedCount: selected };
  }, [users, selectedUserIds]);

  const allSelected = totalCount > 0 && selectedCount === totalCount;

  const chevronRotation = useSharedValue(isCollapsed ? 1 : 0);

  React.useEffect(() => {
    chevronRotation.value = withTiming(isCollapsed ? 1 : 0, { duration: 200 });
  }, [isCollapsed, chevronRotation]);

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(chevronRotation.value, [0, 1], [0, -90])}deg` },
    ],
  }));

  const handleHeaderPress = useCallback(() => {
    if (onToggleCollapse) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onToggleCollapse();
    }
  }, [onToggleCollapse]);

  const handleSelectAllPress = useCallback(() => {
    onSelectionChange(allSelected ? "none" : "all");
  }, [allSelected, onSelectionChange]);

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      <TouchableOpacity
        onPress={handleHeaderPress}
        style={[
          styles.headerContent,
          { backgroundColor: Colors.ui.background },
        ]}
        activeOpacity={onToggleCollapse ? 0.7 : 1}
        disabled={!onToggleCollapse}
      >
        <View style={styles.headerLeft}>
          {onToggleCollapse && (
            <Animated.View style={animatedChevronStyle}>
              <Feather
                name="chevron-down"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </Animated.View>
          )}
          <DepartmentIcon
            department={department}
            size={12}
            containerSize={24}
          />
          <View style={styles.textContainer}>
            <Text style={[styles.departmentName, { color: Colors.ui.text }]}>
              {department.name}
            </Text>
            <Text
              style={[styles.selectionState, { color: Colors.ui.textMuted }]}
            >
              {selectedCount} of {totalCount} selected
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={handleSelectAllPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.toggleText, { color: Colors.blue.medium }]}>
            {allSelected ? "Deselect" : "Select All"}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 54,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  departmentName: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectionState: {
    fontSize: 12,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "500",
    marginLeft: 8,
  },
});

export default DepartmentHeaderWithActions;
