import { Feather, Ionicons } from "@expo/vector-icons";
import type { EquipmentType } from "@pin/contracts/entities";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import DepartmentSelectorModal from "shared/components/Departments/DepartmentSelectorModal";
import FilterSection from "shared/components/Filters/FilterSection";
import FiltersBottomSheetLayout from "shared/components/Filters/FiltersBottomSheetLayout";
import EquipmentTypeSelectorModal from "shared/components/equipment/EquipmentTypeSelectorModal";
import { PageSheetModal } from "shared/components/ui";
import Divider from "shared/components/ui/Divider";
import OverlappingAvatars from "shared/components/ui/OverlappingAvatars";
import { useDepartmentSelector } from "shared/hooks/useDepartmentSelector";
import { usePaginatedEquipmentTypes } from "src/hooks/equipment";
import { useLocationFilterOptions } from "src/hooks/locations";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  CONDITION_OPTIONS,
  useActiveBuildingFilter,
  useActiveConditionFilter,
  useActiveDepartmentsFilter,
  useActiveEndOfLifeYearFilter,
  useActiveEquipmentTypeFilter,
  useActiveLevelFilter,
  useCurrentTabItemCount,
  useEquipmentFiltersActions,
} from "src/stores/equipmentFiltersStore";
import { useLevels } from "src/stores/tenantStore";

const CURRENT_YEAR = new Date().getFullYear();
const EOL_YEAR_OPTIONS = Array.from(
  { length: 101 },
  (_, i) => CURRENT_YEAR - 50 + i,
);

interface EquipmentFiltersBottomSheetProps {
  isVisible: boolean;
  onDismiss: () => void;
  isLoadingCount?: boolean;
}

const EquipmentFiltersBottomSheet = ({
  isVisible,
  onDismiss,
  isLoadingCount = false,
}: EquipmentFiltersBottomSheetProps) => {
  const Colors = useThemeColors();
  const {
    data: equipmentTypes,
    isLoading: isLoadingEquipmentTypes,
    fetchNextPage: fetchNextEquipmentTypesPage,
    hasNextPage: hasNextEquipmentTypesPage,
    isFetchingNextPage: isFetchingNextEquipmentTypesPage,
  } = usePaginatedEquipmentTypes();
  const { data: filterOptions } = useLocationFilterOptions();
  const levels = useLevels();

  const levelOptions = useMemo(
    () => levels.map((level) => ({ value: level.name, label: level.name })),
    [levels],
  );

  const buildingOptions = useMemo(
    () => (filterOptions?.buildings ?? []).map((b) => ({ value: b, label: b })),
    [filterOptions?.buildings],
  );

  const [equipmentTypeModalVisible, setEquipmentTypeModalVisible] =
    useState(false);
  const [pendingEquipmentType, setPendingEquipmentType] =
    useState<EquipmentType | null>(null);
  const [eolYearModalVisible, setEolYearModalVisible] = useState(false);
  const [pendingEolYear, setPendingEolYear] = useState<number | null>(null);

  const activeConditionFilter = useActiveConditionFilter();
  const activeLevelFilter = useActiveLevelFilter();
  const activeBuildingFilter = useActiveBuildingFilter();
  const activeDepartmentsFilter = useActiveDepartmentsFilter();
  const activeEquipmentTypeFilter = useActiveEquipmentTypeFilter();
  const activeEndOfLifeYearFilter = useActiveEndOfLifeYearFilter();
  const currentTabItemCount = useCurrentTabItemCount();
  const {
    toggleConditionFilter,
    toggleLevelFilter,
    toggleBuildingFilter,
    setDepartmentsFilter,
    toggleEquipmentTypeFilter,
    toggleEndOfLifeYearFilter,
    clearAllFilters,
  } = useEquipmentFiltersActions();

  const deptSelector = useDepartmentSelector({
    onApply: setDepartmentsFilter,
    initialSelection: activeDepartmentsFilter,
  });

  const hasActiveFilters =
    activeConditionFilter !== null ||
    activeLevelFilter !== null ||
    activeBuildingFilter !== null ||
    activeEquipmentTypeFilter !== null ||
    activeEndOfLifeYearFilter !== null;

  const openEquipmentTypeModal = () => {
    if (activeEquipmentTypeFilter) {
      toggleEquipmentTypeFilter(activeEquipmentTypeFilter);
    } else {
      setPendingEquipmentType(activeEquipmentTypeFilter);
      setEquipmentTypeModalVisible(true);
    }
  };

  const handleEquipmentTypeApply = () => {
    if (
      pendingEquipmentType &&
      pendingEquipmentType.id !== activeEquipmentTypeFilter?.id
    ) {
      toggleEquipmentTypeFilter(pendingEquipmentType);
    } else if (!pendingEquipmentType && activeEquipmentTypeFilter) {
      toggleEquipmentTypeFilter(activeEquipmentTypeFilter);
    }
    setEquipmentTypeModalVisible(false);
  };

  const handleEquipmentTypeCancel = () => {
    setPendingEquipmentType(null);
    setEquipmentTypeModalVisible(false);
  };

  const togglePendingEquipmentType = (type: EquipmentType) => {
    setPendingEquipmentType(pendingEquipmentType?.id === type.id ? null : type);
  };

  const handleEquipmentTypesEndReached = useCallback(() => {
    if (hasNextEquipmentTypesPage && !isFetchingNextEquipmentTypesPage) {
      fetchNextEquipmentTypesPage();
    }
  }, [
    fetchNextEquipmentTypesPage,
    hasNextEquipmentTypesPage,
    isFetchingNextEquipmentTypesPage,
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
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          Department
        </Text>
        <TouchableOpacity
          style={styles.deptSelectorButton}
          onPress={deptSelector.openModal}
          disabled={false}
        >
          <OverlappingAvatars size={32} maxVisible={12}>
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

      {buildingOptions.length > 0 && (
        <View style={styles.sectionContainer}>
          <FilterSection
            title="Building"
            options={buildingOptions}
            activeFilters={activeBuildingFilter ? [activeBuildingFilter] : []}
            onFilterChange={toggleBuildingFilter}
          />
        </View>
      )}

      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          Equipment Type
        </Text>
        <View style={styles.equipmentTypeContainer}>
          {activeEquipmentTypeFilter && (
            <TouchableOpacity
              style={[
                styles.equipmentTypeChip,
                {
                  backgroundColor: Colors.orange.light,
                  borderWidth: 1,
                  borderColor: Colors.orange.medium,
                },
              ]}
              onPress={() => {
                setPendingEquipmentType(activeEquipmentTypeFilter);
                setEquipmentTypeModalVisible(true);
              }}
            >
              <Text
                style={[
                  styles.activeEquipmentTypeText,
                  { color: Colors.orange.medium },
                ]}
              >
                {activeEquipmentTypeFilter.name}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.selectEquipmentTypeButton,
              { backgroundColor: Colors.ui.separator },
            ]}
            onPress={openEquipmentTypeModal}
          >
            <Text
              style={[
                styles.selectEquipmentTypeText,
                { color: Colors.ui.text },
              ]}
            >
              {activeEquipmentTypeFilter ? "Clear" : "Select Type"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionContainer}>
        <FilterSection
          title="Level"
          options={levelOptions}
          activeFilters={activeLevelFilter ? [activeLevelFilter] : []}
          onFilterChange={toggleLevelFilter}
        />
      </View>

      <View style={styles.sectionContainer}>
        <FilterSection
          title="Condition"
          options={CONDITION_OPTIONS}
          activeFilters={activeConditionFilter ? [activeConditionFilter] : []}
          onFilterChange={toggleConditionFilter}
        />
      </View>

      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          End of Life Year
        </Text>
        <View style={styles.equipmentTypeContainer}>
          {activeEndOfLifeYearFilter && (
            <TouchableOpacity
              style={[
                styles.equipmentTypeChip,
                {
                  backgroundColor: Colors.orange.light,
                  borderWidth: 1,
                  borderColor: Colors.orange.medium,
                },
              ]}
              onPress={() => {
                setPendingEolYear(activeEndOfLifeYearFilter);
                setEolYearModalVisible(true);
              }}
            >
              <Text
                style={[
                  styles.activeEquipmentTypeText,
                  { color: Colors.orange.medium },
                ]}
              >
                {activeEndOfLifeYearFilter}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.selectEquipmentTypeButton,
              { backgroundColor: Colors.ui.separator },
            ]}
            onPress={() => {
              if (activeEndOfLifeYearFilter) {
                toggleEndOfLifeYearFilter(activeEndOfLifeYearFilter);
              } else {
                setPendingEolYear(activeEndOfLifeYearFilter);
                setEolYearModalVisible(true);
              }
            }}
          >
            <Text
              style={[
                styles.selectEquipmentTypeText,
                { color: Colors.ui.text },
              ]}
            >
              {activeEndOfLifeYearFilter ? "Clear" : "Select Year"}
            </Text>
          </TouchableOpacity>
        </View>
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

      <EquipmentTypeSelectorModal
        visible={equipmentTypeModalVisible}
        onClose={handleEquipmentTypeCancel}
        onApply={handleEquipmentTypeApply}
        isLoading={isLoadingEquipmentTypes}
        activeEquipmentType={pendingEquipmentType}
        onEquipmentTypePress={togglePendingEquipmentType}
        equipmentTypes={equipmentTypes}
        onEndReached={handleEquipmentTypesEndReached}
        isFetchingNextPage={isFetchingNextEquipmentTypesPage}
      />

      <PageSheetModal
        visible={eolYearModalVisible}
        onClose={() => {
          setPendingEolYear(null);
          setEolYearModalVisible(false);
        }}
        onConfirm={
          pendingEolYear
            ? () => {
                if (pendingEolYear !== activeEndOfLifeYearFilter) {
                  toggleEndOfLifeYearFilter(pendingEolYear);
                }
                setEolYearModalVisible(false);
              }
            : undefined
        }
        title="Select End of Life Year"
        showConfirmButton={pendingEolYear !== null}
      >
        <FlatList
          data={EOL_YEAR_OPTIONS}
          keyExtractor={(item) => String(item)}
          initialScrollIndex={50}
          getItemLayout={(_, index) => ({
            length: 57,
            offset: 57 * index,
            index,
          })}
          renderItem={({ item: year }) => {
            const isSelected = pendingEolYear === year;
            return (
              <TouchableOpacity
                style={styles.yearRow}
                onPress={() =>
                  setPendingEolYear(pendingEolYear === year ? null : year)
                }
              >
                <Text style={[styles.yearText, { color: Colors.ui.text }]}>
                  {year}
                </Text>
                <View style={styles.checkContainer}>
                  {isSelected && (
                    <Feather
                      name="check"
                      size={20}
                      color={Colors.blue.medium}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
          ItemSeparatorComponent={() => <Divider />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      </PageSheetModal>
    </FiltersBottomSheetLayout>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "600",
  },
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
  },
  departmentIcon: {
    borderWidth: 2,
  },
  equipmentTypeContainer: {
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  equipmentTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
  },
  activeEquipmentTypeText: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectEquipmentTypeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  selectEquipmentTypeText: {
    fontSize: 13,
  },
  listContainer: {
    paddingBottom: 50,
  },
  yearRow: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  yearText: {
    fontSize: 16,
    fontWeight: "500",
  },
  checkContainer: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default EquipmentFiltersBottomSheet;
