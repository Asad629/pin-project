import type { Department } from "@pin/contracts/entities";
import { useState } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { OverlappingAvatars } from "shared/components/ui";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserDepartments } from "src/stores";
import DepartmentIcon from "./DepartmentIcon";
import DepartmentSelectorModal from "./DepartmentSelectorModal";

interface AccessibleDepartmentsSelectorProps {
  selectedDepartments: Department[];
  onDepartmentsChange: (departments: Department[]) => void;
}

export const AccessibleDepartmentsSelector = ({
  selectedDepartments,
  onDepartmentsChange,
}: AccessibleDepartmentsSelectorProps) => {
  const Colors = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const [pendingDepartments, setPendingDepartments] = useState<Department[]>(
    [],
  );
  const userDepartments = useUserDepartments();

  const openModal = () => {
    setPendingDepartments([...selectedDepartments]);
    setModalVisible(true);
  };

  const handleApply = () => {
    onDepartmentsChange(pendingDepartments);
    setModalVisible(false);
  };

  const handleCancel = () => {
    setPendingDepartments([]);
    setModalVisible(false);
  };

  const toggleDepartment = (dept: Department) => {
    const isSelected = pendingDepartments.some((d) => d.id === dept.id);
    if (isSelected) {
      setPendingDepartments(pendingDepartments.filter((d) => d.id !== dept.id));
    } else {
      setPendingDepartments([...pendingDepartments, dept]);
    }
  };

  const selectAllDepartments = (departments: Department[]) => {
    const newDepartments = departments.filter(
      (dept) => !pendingDepartments.some((d) => d.id === dept.id),
    );
    setPendingDepartments([...pendingDepartments, ...newDepartments]);
  };

  const deselectAllDepartments = (departments: Department[]) => {
    setPendingDepartments(
      pendingDepartments.filter(
        (d) => !departments.some((dept) => dept.id === d.id),
      ),
    );
  };

  return (
    <>
      <TouchableOpacity style={styles.deptSelectorButton} onPress={openModal}>
        <OverlappingAvatars size={32} maxVisible={3}>
          {selectedDepartments.map((department) => (
            <DepartmentIcon
              key={department.id}
              department={department}
              size={16}
              containerSize={32}
              containerStyle={{ borderWidth: 2, borderColor: Colors.ui.card }}
            />
          ))}
        </OverlappingAvatars>
      </TouchableOpacity>

      <DepartmentSelectorModal
        visible={modalVisible}
        onClose={handleCancel}
        onApply={handleApply}
        isLoading={false}
        activeDepartments={pendingDepartments}
        onDepartmentPress={toggleDepartment}
        onSelectAll={selectAllDepartments}
        onDeselectAll={deselectAllDepartments}
        myDepartments={userDepartments}
      />
    </>
  );
};

const styles = StyleSheet.create({
  deptSelectorButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  departmentIcon: {
    borderWidth: 2,
  },
});

export default AccessibleDepartmentsSelector;
