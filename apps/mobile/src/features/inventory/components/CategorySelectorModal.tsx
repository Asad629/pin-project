import { Feather } from "@expo/vector-icons";
import type { InventoryCategory } from "@pin/contracts/entities";
import React, { useCallback, useMemo } from "react";
import {
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { PageSheetModal, Spinner } from "shared/components";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";

interface CategorySelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: () => void;
  isLoading: boolean;
  activeCategories: string[];
  onCategoryPress: (category: string) => void;
  allCategories?: InventoryCategory[];
  filterValue: string;
  onFilterChange: (value: string) => void;
  onEndReached?: () => void;
  isFetchingNextPage?: boolean;
}

type CategorySection = {
  title: string;
  data: InventoryCategory[];
};

const CategorySelectorModal = ({
  visible,
  onClose,
  onApply,
  isLoading,
  activeCategories,
  onCategoryPress,
  allCategories = [],
  filterValue,
  onFilterChange,
  onEndReached,
  isFetchingNextPage = false,
}: CategorySelectorModalProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const filteredSections = useMemo(() => {
    const searchTerm = filterValue.toLowerCase().trim();
    if (!searchTerm) {
      return [{ title: "All categories", data: allCategories }];
    }
    const filteredData = allCategories.filter((category) =>
      category.name.toLowerCase().includes(searchTerm),
    );
    return [{ title: "Filtered Results", data: filteredData }];
  }, [filterValue, allCategories]);

  const renderCategoryRow = useCallback(
    ({ item: category }: { item: InventoryCategory }) => {
      const isSelected = activeCategories.some(
        (categoryId) => categoryId === category.id,
      );

      return (
        <TouchableOpacity
          style={styles.row}
          onPress={() => onCategoryPress(category.id)}
        >
          <View style={styles.rowContent}>
            <Text style={styles.rowText}>{category.name}</Text>
          </View>
          {isSelected && (
            <Feather name="check" size={24} color={colors.blue.medium} />
          )}
        </TouchableOpacity>
      );
    },
    [activeCategories, onCategoryPress, colors.blue.medium],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: CategorySection }) => {
      const { title } = section;

      return (
        <View style={dynamicStyles.sectionHeaderContainer}>
          <View style={styles.headerTitleContainer}>
            <Text style={dynamicStyles.sectionHeaderText}>{title}</Text>
          </View>
          <View style={styles.filterContainer}>
            <TextInput
              style={dynamicStyles.filterContainerInput}
              placeholder="Search for a category"
              value={filterValue}
              onChangeText={onFilterChange}
            />
          </View>
        </View>
      );
    },
    [onFilterChange, filterValue, dynamicStyles],
  );

  const keyExtractor = useCallback((item: InventoryCategory) => item.id, []);

  return (
    <PageSheetModal
      visible={visible}
      onClose={onClose}
      onConfirm={onApply}
      title="Select Categories"
      showConfirmButton={true}
    >
      <SectionList
        sections={filteredSections}
        keyExtractor={keyExtractor}
        renderItem={renderCategoryRow}
        renderSectionHeader={renderSectionHeader}
        ItemSeparatorComponent={() => <Divider />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        stickySectionHeadersEnabled={true}
        ListEmptyComponent={
          isLoading ? <Spinner size="large" color={colors.blue.medium} /> : null
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <Spinner size="large" color={colors.blue.medium} />
          ) : null
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
      />
    </PageSheetModal>
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    sectionHeaderContainer: {
      backgroundColor: "white",
      borderColor: colors.gray.divider,
      borderTopWidth: 0.5,
      borderBottomWidth: 0.5,
      paddingHorizontal: 16,
      paddingVertical: 16,
      gap: 10,
    },
    sectionHeaderText: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.gray.dark,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    filterContainerInput: {
      borderWidth: 0.5,
      borderColor: colors.gray.light,
      padding: 10,
      borderRadius: 10,
    },
  });

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 50,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  row: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
    flexDirection: "row",
    overflow: "hidden",
  },
  rowContent: {
    flex: 1,
  },
  rowText: {
    fontSize: 14,
    fontWeight: "500",
  },
  filterContainer: {
    width: "100%",
  },
});

export default CategorySelectorModal;
