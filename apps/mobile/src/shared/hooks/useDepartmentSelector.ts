import type { Department } from "@pin/contracts/entities";
import { useDepartmentsData } from "hooks";
import { useCallback, useMemo, useState } from "react";
import { useScope, useUserDepartments } from "src/stores";

interface UseDepartmentSelectorOptions {
  onApply: (departments: Department[]) => void;
  initialSelection?: Department[];
}

export function useDepartmentSelector({
  onApply,
  initialSelection = [],
}: UseDepartmentSelectorOptions) {
  const userDepartments = useUserDepartments();
  const scope = useScope();
  const { data: allDepartments, isLoading } = useDepartmentsData();

  const isFlatList = scope === "ALL" && userDepartments.length === 0;

  const myDepartments = useMemo(() => {
    if (isFlatList) return allDepartments || [];
    return userDepartments;
  }, [isFlatList, userDepartments, allDepartments]);

  const otherDepartments = useMemo(() => {
    if (isFlatList) return [];
    if (scope === "TEAMS") return [];
    const myIds = new Set(userDepartments.map((d) => d.id));
    return (allDepartments || []).filter((d) => !myIds.has(d.id));
  }, [isFlatList, userDepartments, allDepartments, scope]);

  const [modalVisible, setModalVisible] = useState(false);
  const [pendingDepartments, setPendingDepartments] = useState<Department[]>(
    [],
  );

  const openModal = useCallback(() => {
    setPendingDepartments([...initialSelection]);
    setModalVisible(true);
  }, [initialSelection]);

  const handleApply = useCallback(() => {
    onApply(pendingDepartments);
    setModalVisible(false);
  }, [pendingDepartments, onApply]);

  const handleCancel = useCallback(() => {
    setPendingDepartments([]);
    setModalVisible(false);
  }, []);

  const toggleDepartment = useCallback((dept: Department) => {
    setPendingDepartments((prev) => {
      const isSelected = prev.some((d) => d.id === dept.id);
      return isSelected
        ? prev.filter((d) => d.id !== dept.id)
        : [...prev, dept];
    });
  }, []);

  const selectAllDepartments = useCallback((departments: Department[]) => {
    setPendingDepartments((prev) => {
      const newDepts = departments.filter(
        (dept) => !prev.some((d) => d.id === dept.id),
      );
      return [...prev, ...newDepts];
    });
  }, []);

  const deselectAllDepartments = useCallback((departments: Department[]) => {
    setPendingDepartments((prev) =>
      prev.filter((d) => !departments.some((dept) => dept.id === d.id)),
    );
  }, []);

  return {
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
  };
}
