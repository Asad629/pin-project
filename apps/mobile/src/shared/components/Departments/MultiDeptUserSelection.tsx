import { Feather } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import React, { useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { DepartmentIcon, Spinner } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import Divider from "../ui/Divider";
import MeBadge from "../ui/MeBadge";

interface MultiDeptUserSelectionProps {
  userId: string;
  userName: string;
  departments: Department[];
  currentUserId?: string;
  onDepartmentSelect: (
    department: Department,
    userId: string,
    userName: string,
  ) => Promise<void>;
}

const MultiDeptUserSelection = ({
  userId,
  userName,
  departments,
  currentUserId,
  onDepartmentSelect,
}: MultiDeptUserSelectionProps) => {
  const Colors = useThemeColors();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleDepartmentSelect = async (
    department: Department,
  ): Promise<void> => {
    setIsLoading(true);
    try {
      await onDepartmentSelect(department, userId, userName);
    } catch (error) {
      console.error(error, "Error in handleDepartmentSelect");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Spinner />;
  }

  const sectionData = [
    {
      title: "Assigning to",
      data: [
        {
          id: "manager-header",
          name: userName,
          isManagerHeader: true,
        },
      ],
    },
    {
      title: "Select Department",
      data: departments,
    },
  ];

  const renderItem = ({
    item,
  }: {
    item: Department | { id: string; name: string; isManagerHeader?: boolean };
  }) => {
    if ("isManagerHeader" in item && item.isManagerHeader) {
      return (
        <Pressable
          style={[styles.row, { backgroundColor: Colors.ui.card }]}
          disabled
        >
          <View style={styles.content}>
            <View style={styles.nameContainer}>
              <Text style={[styles.name, { color: Colors.ui.text }]}>
                {item.name}
              </Text>
              {currentUserId === userId && <MeBadge />}
            </View>
          </View>
        </Pressable>
      );
    }

    const department = item as Department;
    return (
      <Pressable
        style={[styles.row, { backgroundColor: Colors.ui.card }]}
        onPress={() => handleDepartmentSelect(department)}
      >
        <DepartmentIcon department={department} />
        <View style={styles.content}>
          <Text style={[styles.name, { color: Colors.ui.text }]}>
            {department.name}
          </Text>
        </View>
        <View style={styles.iconContainer}>
          <Feather
            name="chevron-right"
            size={18}
            color={Colors.ui.textSecondary}
          />
        </View>
      </Pressable>
    );
  };

  const renderSectionHeader = ({
    section: { title },
  }: {
    section: { title: string };
  }) => (
    <View
      style={[
        styles.sectionHeader,
        {
          backgroundColor: Colors.ui.background,
          borderBottomColor: Colors.ui.border,
        },
      ]}
    >
      <Text
        style={[styles.sectionHeaderText, { color: Colors.ui.textSecondary }]}
      >
        {title}
      </Text>
    </View>
  );

  return (
    <SectionList
      style={{ backgroundColor: Colors.ui.background }}
      contentInsetAdjustmentBehavior="automatic"
      sections={sectionData}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      ItemSeparatorComponent={() => <Divider />}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
};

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
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: "500",
  },
  iconContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});

export default MultiDeptUserSelection;
