import { Feather } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import React, { useCallback, useMemo } from "react";
import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { PageSheetModal, Spinner } from "../ui";
import Divider from "../ui/Divider";
import DepartmentIcon from "./DepartmentIcon";

interface DepartmentSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: () => void;
  isLoading: boolean;
  activeDepartments: Department[];
  onDepartmentPress: (department: Department) => void;
  onSelectAll?: (departments: Department[]) => void;
  onDeselectAll?: (departments: Department[]) => void;
  myDepartments: Department[];
  otherDepartments?: Department[];
  isFlatList?: boolean;
}

type DepartmentSection = {
  title: string;
  data: Department[];
};

const DepartmentSelectorModal = ({
  visible,
  onClose,
  onApply,
  isLoading,
  activeDepartments,
  onDepartmentPress,
  onSelectAll,
  onDeselectAll,
  myDepartments,
  otherDepartments,
  isFlatList = false,
}: DepartmentSelectorModalProps) => {
  const Colors = useThemeColors();
  const hasSelection = activeDepartments.length > 0;

  const sections = useMemo((): DepartmentSection[] => {
    const sectionData: DepartmentSection[] = [];

    if (myDepartments?.length) {
      sectionData.push({
        title: isFlatList ? "ALL TEAMS" : "MY TEAMS",
        data: myDepartments,
      });
    }

    if (otherDepartments?.length) {
      sectionData.push({ title: "OTHER TEAMS", data: otherDepartments });
    }

    return sectionData;
  }, [myDepartments, otherDepartments, isFlatList]);

  const renderDepartmentRow = useCallback(
    ({ item: department }: { item: Department }) => {
      const isSelected = activeDepartments.some(
        (dept) => dept.id === department.id,
      );

      return (
        <TouchableOpacity
          style={styles.departmentRow}
          onPress={() => onDepartmentPress(department)}
        >
          <DepartmentIcon department={department} />
          <View style={styles.departmentContent}>
            <Text style={[styles.departmentText, { color: Colors.ui.text }]}>
              {department.name}
            </Text>
          </View>
          {isSelected && (
            <Feather name="check" size={24} color={Colors.blue.medium} />
          )}
        </TouchableOpacity>
      );
    },
    [activeDepartments, onDepartmentPress, Colors],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: DepartmentSection }) => {
      const { title, data: depts } = section;
      const selectedCount = depts.filter((dept) =>
        activeDepartments.some((activeDept) => activeDept.id === dept.id),
      ).length;
      const allSelected = selectedCount === depts.length && depts.length > 0;

      const handleSelectAll = () => {
        if (allSelected) {
          onDeselectAll?.(depts);
        } else {
          onSelectAll?.(depts);
        }
      };

      return (
        <View
          style={[
            styles.sectionHeaderContainer,
            {
              backgroundColor: Colors.ui.card,
              borderColor: Colors.ui.separator,
            },
          ]}
        >
          <Text
            style={[styles.sectionHeaderText, { color: Colors.ui.textMuted }]}
          >
            {title}
          </Text>
          {(onSelectAll || onDeselectAll) && (
            <TouchableOpacity
              style={[
                styles.selectAllButton,
                { backgroundColor: Colors.blue.light },
              ]}
              onPress={handleSelectAll}
            >
              <Text
                style={[styles.selectAllText, { color: Colors.blue.medium }]}
              >
                {allSelected ? "Deselect All" : "Select All"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      );
    },
    [activeDepartments, onSelectAll, onDeselectAll, Colors],
  );

  const keyExtractor = useCallback(
    (item: Department) => item.id.toString(),
    [],
  );

  return (
    <PageSheetModal
      visible={visible}
      onClose={onClose}
      onConfirm={hasSelection ? onApply : undefined}
      title="Select Teams"
      showConfirmButton={hasSelection}
    >
      <SectionList
        sections={sections}
        keyExtractor={keyExtractor}
        renderItem={renderDepartmentRow}
        renderSectionHeader={renderSectionHeader}
        ItemSeparatorComponent={() => <Divider />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        stickySectionHeadersEnabled={true}
        ListEmptyComponent={
          isLoading ? <Spinner size="large" color={Colors.blue.medium} /> : null
        }
      />
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 50,
  },
  sectionHeaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  selectAllButton: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  selectAllText: {
    fontSize: 12,
    fontWeight: "500",
  },
  departmentRow: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
    flexDirection: "row",
    overflow: "hidden",
  },
  departmentContent: {
    flex: 1,
  },
  departmentText: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default DepartmentSelectorModal;
