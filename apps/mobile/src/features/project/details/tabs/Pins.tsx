import { Feather } from "@expo/vector-icons";
import type { Pin, ProjectCategory } from "@pin/contracts/entities";
import { projectKeys } from "@pin/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { toast } from "sonner-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import { PinCard } from "src/features/pins";
import {
  useProjectCategories,
  useProjectGroupedPins,
} from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { removePinsFromProject } from "src/services/projects";
import { useLevels } from "src/stores";
import { formatLocationWithLevel } from "src/utils/levels";
import * as DropdownMenu from "zeego/dropdown-menu";
import { CategoryManageMenu } from "../../components";

type PinsTabProps = {
  projectId: string;
  canEdit: boolean;
};

interface CategorySection {
  category: ProjectCategory;
  data: Pin[];
}

function CategoryHeader({
  category,
  completePins,
  totalPins,
  isCollapsed,
  onToggle,
  canEdit,
  isLoading,
  onEditCategory,
  onDeleteCategory,
  onAddPins,
}: {
  category: ProjectCategory;
  completePins: number;
  totalPins: number;
  isCollapsed: boolean;
  onToggle: () => void;
  canEdit: boolean;
  isLoading: boolean;
  onEditCategory: (id: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddPins: (id: string) => void;
}) {
  const Colors = useThemeColors();
  const chevronRotation = useSharedValue(isCollapsed ? 1 : 0);

  useEffect(() => {
    chevronRotation.value = withTiming(isCollapsed ? 1 : 0, { duration: 200 });
  }, [isCollapsed, chevronRotation]);

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(chevronRotation.value, [0, 1], [0, -90])}deg` },
    ],
  }));

  return (
    <View style={styles.categoryHeader}>
      <TouchableOpacity
        onPress={onToggle}
        style={styles.categoryHeaderContent}
        activeOpacity={0.7}
      >
        <View style={styles.categoryHeaderLeft}>
          <Animated.View style={animatedChevronStyle}>
            <Feather
              name="chevron-down"
              size={16}
              color={Colors.ui.textSecondary}
            />
          </Animated.View>
          <View
            style={[styles.categoryDot, { backgroundColor: category.color }]}
          />
          <View style={styles.categoryTextContainer}>
            <Text style={[styles.categoryName, { color: Colors.ui.text }]}>
              {category.name}
            </Text>
            <Text
              style={[styles.categoryCount, { color: Colors.ui.textSecondary }]}
            >
              {completePins}/{totalPins} completed
            </Text>
          </View>
        </View>

        <View style={styles.categoryHeaderRight}>
          {canEdit && category.id !== "uncategorized" && (
            <>
              <TouchableOpacity
                onPress={() => onAddPins(category.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Feather
                  name="plus"
                  size={18}
                  color={Colors.ui.textSecondary}
                />
              </TouchableOpacity>
              <CategoryManageMenu
                trigger={
                  <TouchableOpacity disabled={isLoading} activeOpacity={0.7}>
                    <Feather
                      name="more-horizontal"
                      size={18}
                      color={Colors.ui.textSecondary}
                    />
                  </TouchableOpacity>
                }
                onOptionSelect={(action) => {
                  if (action === "edit") onEditCategory(category.id);
                }}
                onDeleteCategory={() => onDeleteCategory(category.id)}
                disabled={isLoading}
              />
            </>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const PinsTab = ({ projectId, canEdit }: PinsTabProps) => {
  const router = useRouter();
  const Colors = useThemeColors();
  const levels = useLevels();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const { groupedPins, isLoading, refetch } = useProjectGroupedPins(projectId);
  const { deleteProjectCategory, updateProjectCategory } =
    useProjectCategories(projectId);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const invalidateProjectQueries = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.detail(projectId),
    });
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.groupedPins(projectId),
    });
  }, [projectId, queryClient]);

  const handleMovePinToCategory = useCallback(
    async (pinId: string, fromCategoryId: string, toCategoryId: string) => {
      if (fromCategoryId === toCategoryId) return;
      try {
        if (fromCategoryId !== "uncategorized") {
          const fromCat = groupedPins?.find((c) => c.id === fromCategoryId);
          if (fromCat) {
            await updateProjectCategory({
              projectId,
              categoryId: fromCategoryId,
              category: {
                name: fromCat.name,
                color: fromCat.color,
                pinIds: (fromCat.pins ?? [])
                  .filter((p) => p.id !== pinId)
                  .map((p) => p.id),
              },
            });
          }
        }
        if (toCategoryId !== "uncategorized") {
          const toCat = groupedPins?.find((c) => c.id === toCategoryId);
          if (toCat) {
            const nextIds = Array.from(
              new Set([...(toCat.pins ?? []).map((p) => p.id), pinId]),
            );
            await updateProjectCategory({
              projectId,
              categoryId: toCategoryId,
              category: {
                name: toCat.name,
                color: toCat.color,
                pinIds: nextIds,
              },
            });
          }
        }
        invalidateProjectQueries();
        toast.success("Pin moved");
      } catch {
        toast.error("Failed to move pin");
      }
    },
    [groupedPins, projectId, updateProjectCategory, invalidateProjectQueries],
  );

  const handleRemovePinFromProject = useCallback(
    async (pinId: string) => {
      try {
        await removePinsFromProject(projectId, [pinId]);
        invalidateProjectQueries();
        toast.success("Pin removed from project");
      } catch {
        toast.error("Failed to remove pin");
      }
    },
    [projectId, invalidateProjectQueries],
  );

  const toggleCollapsed = useCallback((id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleAddPinsToCategory = (categoryId: string) => {
    router.push({
      pathname: "/(protected)/projects/[id]/manage/add-pins-to-category",
      params: { id: projectId, categoryId },
    });
  };

  const handlePinPress = (pin: Pin) => {
    router.push(`/(protected)/pins/${pin.id}`);
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteProjectCategory(id);
      mixpanel.track("Deleted project category", { projectId, categoryId: id });
      toast.success("Category deleted successfully");
    } catch (error) {
      mixpanel.track("Error deleting project category", {
        projectId,
        categoryId: id,
        error,
      });
      toast.error("Error deleting category");
    }
  };

  const handleEditCategory = (categoryId: string) => {
    router.push({
      pathname: "/(protected)/projects/[id]/manage/upsert-category",
      params: { id: projectId, categoryId },
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const sections: CategorySection[] = useMemo(() => {
    if (!groupedPins) return [];
    return groupedPins.map((cat) => ({
      category: cat,
      data: collapsedIds.has(cat.id) ? [] : (cat.pins ?? []),
    }));
  }, [groupedPins, collapsedIds]);

  const renderItem = useCallback(
    ({ item: pin, section }: { item: Pin; section: CategorySection }) => {
      const currentCategoryId = section.category.id;
      const moveTargets = (groupedPins ?? []).filter(
        (c) => c.id !== currentCategoryId && c.id !== "uncategorized",
      );
      const canMoveToOther = currentCategoryId !== "uncategorized";

      const trailingAction = canEdit ? (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            <TouchableOpacity
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.pinMenuButton}
            >
              <Feather
                name="more-horizontal"
                size={18}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content>
            {(moveTargets.length > 0 || canMoveToOther) && (
              <DropdownMenu.Sub>
                <DropdownMenu.SubTrigger key="move">
                  <DropdownMenu.ItemIcon
                    ios={{ name: "folder", pointSize: 18 }}
                    androidIconName="ic_menu_share"
                  />
                  <DropdownMenu.ItemTitle>
                    Move to category
                  </DropdownMenu.ItemTitle>
                </DropdownMenu.SubTrigger>
                <DropdownMenu.SubContent>
                  {moveTargets.map((target) => (
                    <DropdownMenu.Item
                      key={target.id}
                      onSelect={() =>
                        handleMovePinToCategory(
                          pin.id,
                          currentCategoryId,
                          target.id,
                        )
                      }
                    >
                      <DropdownMenu.ItemTitle>
                        {target.name}
                      </DropdownMenu.ItemTitle>
                    </DropdownMenu.Item>
                  ))}
                  {canMoveToOther && (
                    <DropdownMenu.Item
                      key="uncategorized"
                      onSelect={() =>
                        handleMovePinToCategory(
                          pin.id,
                          currentCategoryId,
                          "uncategorized",
                        )
                      }
                    >
                      <DropdownMenu.ItemTitle>
                        Uncategorized
                      </DropdownMenu.ItemTitle>
                    </DropdownMenu.Item>
                  )}
                </DropdownMenu.SubContent>
              </DropdownMenu.Sub>
            )}
            <DropdownMenu.Item
              key="remove"
              onSelect={() => handleRemovePinFromProject(pin.id)}
              destructive
            >
              <DropdownMenu.ItemIcon
                ios={{ name: "trash", pointSize: 18 }}
                androidIconName="ic_menu_delete"
              />
              <DropdownMenu.ItemTitle>
                Remove from project
              </DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      ) : undefined;

      return (
        <PinCard
          key={pin.id}
          compact
          isUser={!!pin?.assignee}
          department={pin.department}
          assignee={pin.assignee}
          title={pin.title}
          createdAt={pin.createdAt}
          urgent={pin.urgent}
          onPress={() => handlePinPress(pin)}
          dueDateTime={pin.dueDateTime}
          resolved={!!pin.completion}
          completedAt={pin.completion?.completedAt}
          isPrivate={pin.isPrivate}
          locationName={formatLocationWithLevel(
            pin.location?.name,
            pin.levelId,
            levels,
          )}
          status={STATUS_OPTIONS_MAP[pin.status]}
          inventoryName={pin.inventory?.name}
          isRecurring={!!pin.recurrenceId}
          isCancelled={pin.status === "CANCELLED"}
          convertedToIncident={!!pin.convertedToIncident}
          trailingAction={trailingAction}
        />
      );
    },
    [
      levels,
      canEdit,
      groupedPins,
      Colors,
      handleMovePinToCategory,
      handleRemovePinFromProject,
    ],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: CategorySection }) => {
      const completePins =
        section.category.pins?.reduce(
          (acc, cur) =>
            acc + (["COMPLETE", "CANCELLED"].includes(cur.status) ? 1 : 0),
          0,
        ) ?? 0;
      const totalPins = section.category.pins?.length ?? 0;

      return (
        <CategoryHeader
          category={section.category}
          completePins={completePins}
          totalPins={totalPins}
          isCollapsed={collapsedIds.has(section.category.id)}
          onToggle={() => toggleCollapsed(section.category.id)}
          canEdit={canEdit}
          isLoading={isLoading}
          onEditCategory={handleEditCategory}
          onDeleteCategory={handleDeleteCategory}
          onAddPins={handleAddPinsToCategory}
        />
      );
    },
    [collapsedIds, toggleCollapsed, canEdit, isLoading],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      contentContainerStyle={[
        styles.listContent,
        sections.length === 0 && styles.emptyListContainer,
      ]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          progressViewOffset={15}
        />
      }
      showsVerticalScrollIndicator={false}
      stickySectionHeadersEnabled={false}
      ListEmptyComponent={
        !isLoading ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
              No pins yet
            </Text>
            <Text
              style={[
                styles.emptyDescription,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Pins added to this project will be grouped by category here.
            </Text>
          </View>
        ) : null
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 80,
    gap: 10,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  emptyDescription: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  categoryHeader: {
    paddingTop: 12,
    paddingBottom: 6,
  },
  categoryHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryTextContainer: {
    flex: 1,
    gap: 2,
  },
  categoryName: {
    fontWeight: "600",
    fontSize: 15,
  },
  categoryCount: {
    fontSize: 12,
  },
  categoryHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pinRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
  },
  pinCardContainer: {
    flex: 1,
  },
  pinMenuButton: {
    paddingHorizontal: 8,
    paddingVertical: 14,
  },
});

export default PinsTab;
