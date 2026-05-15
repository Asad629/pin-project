import useDepartmentsData from "hooks/departments/useDepartmentsData";
import useUsersData from "hooks/users/useUsersData";
import React, { useMemo } from "react";
import { SectionList, StyleSheet, Text, View } from "react-native";
import Divider from "shared/components/ui/Divider";
import { getFullName } from "shared/utils/name";
import useDebounce from "src/hooks/shared/useDebounce";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserProfile } from "src/stores";
import Spinner from "../ui/Spinner";
import SelectableRow from "./SelectableRow";
import { useAssigneeData } from "./useAssigneeData";

interface SectionHeaderProps {
  title: string;
}

function SectionHeader({ title }: SectionHeaderProps) {
  const Colors = useThemeColors();
  return (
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
}

interface AssigneeSelectorProps {
  onPress: (item: any) => void;
  activeAssignee?: string | null;
  searchQuery?: string;
  usersOnly?: boolean;
}

function AssigneeSelector({
  onPress,
  activeAssignee,
  searchQuery = "",
  usersOnly = false,
}: AssigneeSelectorProps) {
  const Colors = useThemeColors();
  const { data: users, isLoading: isLoadingUsers } = useUsersData();
  const { data: departments, isLoading: isLoadingDepartments } =
    useDepartmentsData();
  const userProfile = useUserProfile();

  const scope = userProfile?.role?.scope ?? "TEAMS";

  const sectionData = useAssigneeData({
    users,
    departments,
    activeAssignee: activeAssignee ?? null,
    scope,
    usersOnly,
  });

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const filteredData = useMemo(() => {
    const lowercaseQuery = debouncedSearchQuery.toLowerCase();
    return sectionData
      .map((section) => ({
        ...section,
        data: section.data.filter((item: any) => {
          const displayName =
            "firstName" in item ? getFullName(item) : item.name;
          return (
            displayName?.toLowerCase().includes(lowercaseQuery) ||
            item.departments?.[0]?.name?.toLowerCase().includes(lowercaseQuery)
          );
        }),
      }))
      .filter((section) => section.data.length > 0);
  }, [debouncedSearchQuery, sectionData]);

  if (isLoadingUsers || isLoadingDepartments) {
    return <Spinner />;
  }

  const renderItem = ({ item }: { item: any }) => {
    const isActive = activeAssignee === item?.id;
    const departmentName = item?.departments?.[0]?.name;

    return (
      <SelectableRow
        item={item}
        isActive={isActive}
        onPress={onPress}
        departmentName={departmentName}
      />
    );
  };

  const renderSectionHeader = ({
    section: { title },
  }: {
    section: { title: string };
  }) => <SectionHeader title={title} />;

  return (
    <SectionList
      style={{ backgroundColor: Colors.ui.background }}
      contentInsetAdjustmentBehavior="automatic"
      sections={filteredData}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      ItemSeparatorComponent={() => <Divider />}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}

const styles = StyleSheet.create({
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

export default AssigneeSelector;
