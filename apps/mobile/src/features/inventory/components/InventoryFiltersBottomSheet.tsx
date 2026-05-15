import { Ionicons } from "@expo/vector-icons";
import type { InventoryStockStatus } from "@pin/contracts/inventory";
import { usePaginatedInventoryCategories } from "hooks";
import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import DepartmentSelectorModal from "shared/components/Departments/DepartmentSelectorModal";
import FilterSection from "shared/components/Filters/FilterSection";
import FiltersBottomSheetLayout from "shared/components/Filters/FiltersBottomSheetLayout";
import Divider from "shared/components/ui/Divider";
import OverlappingAvatars from "shared/components/ui/OverlappingAvatars";
import { useDepartmentSelector } from "shared/hooks/useDepartmentSelector";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  useActiveCategoriesFilter,
  useActiveDepartmentsFilter,
  useActiveLevelFilter,
  useActiveStatusFilter,
  useCurrentTabItemCount,
  useHasActiveInventoryFilters,
  useInventoryFiltersActions,
} from "src/stores/inventoryFiltersStore";
import { useLevels } from "src/stores/tenantStore";
import CategorySelectorModal from "./CategorySelectorModal";

interface InventoryFiltersBottomSheetProps {
  isVisible: boolean;
  onDismiss: () => void;
  isLoadingCount?: boolean;
}

const InventoryFiltersBottomSheet = ({
  isVisible,
  onDismiss,
  isLoadingCount = false,
}: InventoryFiltersBottomSheetProps) => {
  const Colors = useThemeColors();
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const {
    data: categories,
    isLoading: isLoadingCategories,
    fetchNextPage: fetchNextCategoriesPage,
    hasNextPage: hasNextCategoriesPage,
    isFetchingNextPage: isFetchingNextCategoriesPage,
  } = usePaginatedInventoryCategories(categorySearchQuery);
  const levels = useLevels();

  const levelOptions = useMemo(
    () => levels.map((level) => ({ value: level.name, label: level.name })),
    [levels],
  );

  const inventoryLevelOptions: Array<{
    value: InventoryStockStatus;
    label: string;
  }> = [
    { value: "inStock", label: "In Stock" },
    { value: "lowStock", label: "Low Stock" },
    { value: "outOfStock", label: "Out of Stock" },
    { value: "overstocked", label: "Overstocked" },
  ];

  const [categoriesModalVisible, setCategoriesModalVisible] = useState(false);
  const [pendingCategories, setPendingCategories] = useState<string[]>([]);

  const activeLevelFilter = useActiveLevelFilter();
  const activeCategoriesFilter = useActiveCategoriesFilter();
  const activeStatusFilter = useActiveStatusFilter();
  const activeDepartmentsFilter = useActiveDepartmentsFilter();
  const currentTabItemCount = useCurrentTabItemCount();
  const hasActiveFilters = useHasActiveInventoryFilters();
  const {
    toggleLevelFilter,
    setDepartmentsFilter,
    setCategoriesFilter,
    setStatusFilter,
    clearAllFilters,
  } = useInventoryFiltersActions();

  const deptSelector = useDepartmentSelector({
    onApply: setDepartmentsFilter,
    initialSelection: activeDepartmentsFilter,
  });

  const openCategoriesModal = () => {
    setCategorySearchQuery("");
    setPendingCategories(activeCategoriesFilter);
    setCategoriesModalVisible(true);
  };

  const handleCategoryApply = () => {
    setCategoriesFilter(pendingCategories);
    setCategorySearchQuery("");
    setCategoriesModalVisible(false);
  };

  const handleCategoryCancel = () => {
    setCategorySearchQuery("");
    setPendingCategories([]);
    setCategoriesModalVisible(false);
  };

  const handleCategoryPress = (selectedCategory: string) => {
    if (pendingCategories.includes(selectedCategory))
      return setPendingCategories(
        pendingCategories.filter((c) => c !== selectedCategory),
      );
    return setPendingCategories([...pendingCategories, selectedCategory]);
  };

  const handleStatusPress = (selectedStatus: InventoryStockStatus) => {
    if (activeStatusFilter.includes(selectedStatus))
      return setStatusFilter(
        activeStatusFilter.filter((c) => c !== selectedStatus),
      );
    return setStatusFilter([...activeStatusFilter, selectedStatus]);
  };

  const handleCategoriesEndReached = useCallback(() => {
    if (hasNextCategoriesPage && !isFetchingNextCategoriesPage) {
      fetchNextCategoriesPage();
    }
  }, [
    fetchNextCategoriesPage,
    hasNextCategoriesPage,
    isFetchingNextCategoriesPage,
  ]);

  return (
    <FiltersBottomSheetLayout
      isVisible={isVisible}
      onDismiss={onDismiss}
      count={currentTabItemCount}
      label={currentTabItemCount === 1 ? "item" : "items"}
      hasActiveFilters={hasActiveFilters}
      onClearAll={clearAllFilters}
      isLoadingCount={isLoadingCount}
    >
      <Divider />

      {/* Department Section */}
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          Department
        </Text>
        <TouchableOpacity
          style={styles.deptSelectorButton}
          onPress={deptSelector.openModal}
          disabled={false}
        >
          <OverlappingAvatars size={32} maxVisible={11}>
            {activeDepartmentsFilter.map((department) => (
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
            color={Colors.ui.text}
          />
        </TouchableOpacity>
      </View>

      {/* Category Section */}
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          Category
        </Text>
        <TouchableOpacity
          style={styles.catSelectorButton}
          onPress={openCategoriesModal}
          disabled={isLoadingCategories}
        >
          <Text style={[styles.catSelectorText, { color: Colors.ui.text }]}>
            {activeCategoriesFilter.length
              ? `${activeCategoriesFilter.length} Selected`
              : "All categories"}
          </Text>
          <Ionicons
            name="chevron-down-outline"
            size={18}
            color={Colors.ui.text}
          />
        </TouchableOpacity>
      </View>

      {/* Stock Status Section */}
      <View style={styles.sectionContainer}>
        <FilterSection
          title="Status"
          options={inventoryLevelOptions}
          activeFilters={activeStatusFilter}
          onFilterChange={handleStatusPress}
        />
      </View>

      {/* Level Section */}
      <View style={styles.sectionContainer}>
        <FilterSection
          title="Level"
          options={levelOptions}
          activeFilters={activeLevelFilter ? [activeLevelFilter] : []}
          onFilterChange={toggleLevelFilter}
        />
      </View>

      <DepartmentSelectorModal
        visible={deptSelector.modalVisible}
        onClose={deptSelector.handleCancel}
        onApply={deptSelector.handleApply}
        isLoading={false}
        activeDepartments={deptSelector.pendingDepartments}
        onDepartmentPress={deptSelector.toggleDepartment}
        onSelectAll={deptSelector.selectAllDepartments}
        onDeselectAll={deptSelector.deselectAllDepartments}
        myDepartments={deptSelector.myDepartments}
        otherDepartments={deptSelector.otherDepartments}
        isFlatList={deptSelector.isFlatList}
      />

      <CategorySelectorModal
        visible={categoriesModalVisible}
        onClose={handleCategoryCancel}
        onApply={handleCategoryApply}
        isLoading={isLoadingCategories}
        activeCategories={pendingCategories}
        onCategoryPress={handleCategoryPress}
        allCategories={categories}
        filterValue={categorySearchQuery}
        onFilterChange={setCategorySearchQuery}
        onEndReached={handleCategoriesEndReached}
        isFetchingNextPage={isFetchingNextCategoriesPage}
      />
    </FiltersBottomSheetLayout>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    paddingVertical: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "400",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  deptSelectorButton: {
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "space-between",
  },
  departmentIcon: {
    borderWidth: 2,
  },
  catSelectorButton: {
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  catSelectorText: {},
});

export default InventoryFiltersBottomSheet;
