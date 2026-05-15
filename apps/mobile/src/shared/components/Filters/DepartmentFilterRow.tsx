import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDepartmentSelector } from "shared/hooks/useDepartmentSelector";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useDepartmentActions, useDepartmentsSelection } from "src/stores";
import DepartmentIcon from "../Departments/DepartmentIcon";
import DepartmentSelectorModal from "../Departments/DepartmentSelectorModal";
import OverlappingAvatars from "../ui/OverlappingAvatars";

const DepartmentFilterRow = () => {
  const Colors = useThemeColors();
  const selectedDepartments = useDepartmentsSelection();
  const { setDepartmentsSelection } = useDepartmentActions();

  const {
    myDepartments,
    otherDepartments,
    isFlatList,
    isLoading,
    modalVisible,
    pendingDepartments,
    openModal,
    handleApply,
    handleCancel,
    toggleDepartment,
    selectAllDepartments,
    deselectAllDepartments,
  } = useDepartmentSelector({
    onApply: setDepartmentsSelection,
    initialSelection: selectedDepartments,
  });

  return (
    <View>
      <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
        Select Teams
      </Text>
      <TouchableOpacity
        style={styles.deptSelectorButton}
        onPress={openModal}
        disabled={isLoading}
      >
        <OverlappingAvatars size={32} maxVisible={12}>
          {selectedDepartments.map((department) => (
            <DepartmentIcon
              key={department.id}
              department={department}
              size={16}
              containerSize={32}
              containerStyle={{
                ...styles.departmentIcon,
                borderColor: Colors.ui.card,
              }}
            />
          ))}
        </OverlappingAvatars>
        <Ionicons
          name="chevron-down-outline"
          size={18}
          color={Colors.ui.textMuted}
        />
      </TouchableOpacity>

      <DepartmentSelectorModal
        visible={modalVisible}
        onClose={handleCancel}
        onApply={handleApply}
        isLoading={isLoading}
        activeDepartments={pendingDepartments}
        onDepartmentPress={toggleDepartment}
        onSelectAll={selectAllDepartments}
        onDeselectAll={deselectAllDepartments}
        myDepartments={myDepartments}
        otherDepartments={otherDepartments}
        isFlatList={isFlatList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  deptSelectorButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  departmentIcon: {
    borderWidth: 2,
  },
});

export default DepartmentFilterRow;
