import { projectKeys } from "@pin/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import Checkbox from "expo-checkbox";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { HeaderLeft, HeaderWithSearch, Spinner } from "shared/components";
import { toast } from "sonner-native";
import { useProjectCategories } from "src/hooks/projects";
import useAvailablePinsForProject from "src/hooks/projects/useAvailablePinsForProject";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { addPinsToProject } from "src/services/projects";
import { useLevels } from "src/stores";
import { formatLocationWithLevel } from "src/utils/levels";

export default function AddPinsToCategoryScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { id: projectId, categoryId } = useLocalSearchParams<{
    id: string;
    categoryId: string;
  }>();
  const levels = useLevels();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPins, setSelectedPins] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const {
    pins,
    isLoading,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAvailablePinsForProject(projectId, searchTerm);

  const { categories, updateProjectCategory } = useProjectCategories(projectId);
  const category = categories?.find((c) => c.id === categoryId);

  const togglePin = useCallback((id: string) => {
    setSelectedPins((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const handleSave = async () => {
    if (selectedPins.length === 0) {
      router.back();
      return;
    }
    try {
      setIsSaving(true);
      await addPinsToProject(projectId, selectedPins);
      if (category) {
        const existingCategoryPinIds = category.pins?.map((p) => p.id) ?? [];
        await updateProjectCategory({
          projectId,
          categoryId,
          category: {
            name: category.name,
            color: category.color,
            pinIds: [...new Set([...existingCategoryPinIds, ...selectedPins])],
          },
        });
      }
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.detail(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.groupedPins(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.availablePins(projectId),
      });
      queryClient.invalidateQueries({ queryKey: projectKeys.all() });
      mixpanel.track(
        category ? "Added pins to category" : "Added pins to project",
        {
          projectId,
          categoryId,
          count: selectedPins.length,
        },
      );
      toast.success(
        `${selectedPins.length} pin${selectedPins.length === 1 ? "" : "s"} added`,
      );
      router.back();
    } catch {
      toast.error(
        category
          ? "Failed to add pins to category"
          : "Failed to add pins to project",
      );
    } finally {
      setIsSaving(false);
    }
  };

  useLayoutEffect(() => {
    const headerRightButton = () => (
      <TouchableOpacity
        onPress={handleSave}
        disabled={isSaving}
        style={styles.headerButton}
      >
        {isSaving ? (
          <Spinner noContainer size="small" color={Colors.blue.medium} />
        ) : (
          <Text
            style={[
              styles.headerButtonText,
              {
                color: isSaving ? Colors.ui.textSecondary : Colors.blue.medium,
              },
            ]}
          >
            Save
          </Text>
        )}
      </TouchableOpacity>
    );

    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerLeft: () => <HeaderLeft />,
        headerSearchBarOptions: {
          placeholder: "Search pins...",
          onChangeText: (event: { nativeEvent: { text: string } }) =>
            setSearchTerm(event.nativeEvent.text),
          onCancelButtonPress: () => setSearchTerm(""),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
        headerRight: headerRightButton,
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <View style={styles.androidHeaderLeft}>
            <HeaderLeft />
            <HeaderWithSearch
              title="Add Pins"
              searchPlaceholder="Search pins..."
              searchQuery={searchTerm}
              onSearchChange={setSearchTerm}
            />
          </View>
        ),
        headerTitle: () => null,
        headerStyle: { height: 100 },
        headerRight: headerRightButton,
      });
    }
  }, [navigation, handleSave, isSaving, searchTerm, Colors]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      const isSelected = selectedPins.includes(item.id);
      return (
        <TouchableOpacity
          style={[styles.pinRow, { borderBottomColor: Colors.ui.separator }]}
          onPress={() => togglePin(item.id)}
        >
          <Checkbox
            value={isSelected}
            onValueChange={() => togglePin(item.id)}
            style={styles.checkbox}
            color={isSelected ? Colors.blue.medium : undefined}
          />
          <View style={styles.pinInfo}>
            <Text style={[styles.pinTitle, { color: Colors.ui.text }]}>
              {item.title}
            </Text>
            {item.location && (
              <Text
                style={[styles.pinLocation, { color: Colors.ui.textSecondary }]}
              >
                {formatLocationWithLevel(
                  item.location?.name,
                  item.levelId,
                  levels,
                )}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [selectedPins, Colors, levels, togglePin],
  );

  if (isLoading && !pins?.length) {
    return <Spinner />;
  }

  return (
    <FlatList
      style={{ backgroundColor: Colors.ui.card }}
      contentInsetAdjustmentBehavior="automatic"
      data={isFetching && !pins?.length ? [] : pins}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      renderItem={renderItem}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
      }}
      onEndReachedThreshold={0.5}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListEmptyComponent={
        <View style={styles.centered}>
          <Text style={[styles.emptyText, { color: Colors.ui.textSecondary }]}>
            {searchTerm ? "No matching pins" : "No pins available to add"}
          </Text>
          <Text
            style={[styles.emptySubtext, { color: Colors.ui.textSecondary }]}
          >
            Recurring pins and pins already in a project can&apos;t be added.
          </Text>
        </View>
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.centered}>
            <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  pinRow: {
    flexDirection: "row",
    gap: 12,
    borderBottomWidth: 1,
    padding: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  checkbox: {
    borderRadius: 4,
  },
  pinInfo: {
    flex: 1,
    gap: 4,
  },
  pinTitle: {
    fontSize: 15,
  },
  pinLocation: {
    fontSize: 12,
  },
  centered: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
  },
  emptySubtext: {
    fontSize: 13,
    marginTop: 6,
    paddingHorizontal: 32,
    textAlign: "center",
  },
  headerButton: {
    paddingHorizontal: 4,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 44,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  androidHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
});
