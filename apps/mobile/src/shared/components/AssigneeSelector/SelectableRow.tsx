import { Feather } from "@expo/vector-icons";
import type { Department, User } from "@pin/contracts/entities";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import DepartmentIcon from "../Departments/DepartmentIcon";
import UserAvatar from "../people/UserAvatar";
import MeBadge from "../ui/MeBadge";
import OverlappingAvatars from "../ui/OverlappingAvatars";

interface SelectableRowProps {
  item: User | Department;
  isActive: boolean;
  onPress: (item: User | Department) => void;
  departmentName?: string;
}

function SelectableRow({
  item,
  isActive,
  onPress,
  departmentName,
}: SelectableRowProps) {
  const Colors = useThemeColors();
  const isDepartment = !("firstName" in item);
  const user = item as User;
  const department = item as Department;
  const isMultiDepartmentUser = !isDepartment && user?.departments?.length > 1;

  const renderAvatar = () => {
    if (isDepartment) {
      return <DepartmentIcon department={department} />;
    }

    return <UserAvatar user={user} />;
  };

  return (
    <Pressable
      style={[
        styles.row,
        { backgroundColor: Colors.ui.card },
        isActive && { backgroundColor: Colors.ui.separator },
      ]}
      onPress={() => onPress(item)}
    >
      {renderAvatar()}

      <View style={styles.content}>
        <View style={styles.nameContainer}>
          <Text style={[styles.name, { color: Colors.ui.text }]}>
            {isDepartment ? department.name : getFullName(user)}
          </Text>
          {!isDepartment && (user as any)?.isMe && <MeBadge />}
        </View>
        {!isDepartment && (
          <>
            {isMultiDepartmentUser ? (
              <OverlappingAvatars size={20} maxVisible={5} overlap={-6}>
                {user.departments.map((dept) => (
                  <DepartmentIcon
                    key={dept.id}
                    department={dept}
                    size={10}
                    containerSize={20}
                    showBorder
                    borderWidth={styles.overlappingDepartmentIcon.borderWidth}
                    borderColor={Colors.ui.card}
                  />
                ))}
              </OverlappingAvatars>
            ) : (
              departmentName && (
                <Text
                  style={[
                    styles.departmentLabel,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {departmentName}
                </Text>
              )
            )}
          </>
        )}
      </View>

      <View style={styles.iconContainer}>
        {isActive && (
          <Feather name="check" size={24} color={Colors.blue.medium} />
        )}
        {isMultiDepartmentUser && (
          <Feather
            name="chevron-right"
            size={18}
            color={Colors.ui.textSecondary}
          />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: "center",
    gap: 16,
    flexDirection: "row",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: "500",
  },
  departmentLabel: {
    fontSize: 12,
    fontWeight: "400",
  },

  overlappingDepartmentIcon: {
    borderWidth: 1,
  },
  iconContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
});

export default SelectableRow;
