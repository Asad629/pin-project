import { Feather } from "@expo/vector-icons";
import type { Project } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { HeaderWithSearch, Spinner } from "shared/components";
import ProgressBar from "shared/components/ProgressBar";
import { toast } from "sonner-native";
import { usePinDetails } from "src/hooks/pins";
import { useProjectsList } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

export default function SelectProjectForPinScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const Colors = useThemeColors();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin, addToProject, removeFromProject, isUpdatingProject } =
    usePinDetails(pinId);
  const { projects, isLoading } = useProjectsList({ status: "ACTIVE" });

  const currentProjectId = pin?.projects?.[0]?.id ?? null;

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Project for Pin Details" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({ headerTitle: "Select Project" });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Project"
            searchPlaceholder=""
            searchQuery=""
            onSearchChange={() => {}}
          />
        ),
        headerTitle: () => null,
      });
    }
  }, [navigation]);

  const handleSelectProject = async (project: Project) => {
    if (!project.id || !pinId || isUpdatingProject) return;

    const isAlreadyInProject = currentProjectId === project.id;

    try {
      if (isAlreadyInProject) {
        await removeFromProject(project.id);
        toast.success(`Removed from ${project.title}`);
      } else {
        if (currentProjectId) {
          await removeFromProject(currentProjectId);
        }
        await addToProject(project.id);
        toast.success(
          currentProjectId
            ? `Moved to ${project.title}`
            : `Added to ${project.title}`,
        );
      }
      router.back();
    } catch (error) {
      console.error("Error updating project association:", error);
      toast.error("Failed to update project");
    }
  };

  const renderProjectItem = ({ item }: { item: Project }) => {
    const isSelected = item.id === currentProjectId;
    const totalPins = item.totalPins ?? 0;
    const totalCompletePins = item.totalCompletePins ?? 0;
    const totalProgress = !item.totalPins
      ? 0
      : Math.floor((totalCompletePins / totalPins) * 100);

    return (
      <Pressable
        onPress={() => handleSelectProject(item)}
        disabled={isUpdatingProject}
        style={[
          styles.projectItem,
          {
            backgroundColor: Colors.ui.card,
            borderColor: isSelected ? Colors.blue.medium : Colors.ui.separator,
            opacity: isUpdatingProject ? 0.6 : 1,
          },
        ]}
      >
        <View style={styles.projectHeader}>
          <Text
            style={[styles.projectTitle, { color: Colors.ui.text }]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          {isSelected && (
            <Feather name="check-circle" size={18} color={Colors.blue.medium} />
          )}
        </View>
        {item.description ? (
          <Text
            style={[
              styles.projectDescription,
              { color: Colors.ui.textSecondary },
            ]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        ) : null}
        <ProgressBar
          total={totalPins}
          totalCompleted={totalCompletePins}
          style={styles.progressBar}
        />
        <View style={styles.projectFooter}>
          <View
            style={[styles.badge, { backgroundColor: Colors.ui.separator }]}
          >
            <Text style={[styles.badgeText, { color: Colors.ui.text }]}>
              {totalCompletePins}/{totalPins} pins
            </Text>
          </View>
          <Text
            style={[styles.progressText, { color: Colors.ui.textSecondary }]}
          >
            {totalProgress}%
          </Text>
        </View>
        {isSelected && (
          <Text style={[styles.tapToRemove, { color: Colors.ui.textMuted }]}>
            Tap to remove from project
          </Text>
        )}
      </Pressable>
    );
  };

  if (isLoading) {
    return <Spinner />;
  }

  const activeProjects =
    projects?.filter((p: Project) => p.status === "ACTIVE") ?? [];

  return (
    <FlatList
      data={activeProjects}
      keyExtractor={(item) => item.id ?? ""}
      renderItem={renderProjectItem}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Feather name="folder" size={48} color={Colors.ui.textMuted} />
          <Text style={[styles.emptyText, { color: Colors.ui.textMuted }]}>
            No active projects
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    gap: 12,
  },
  projectItem: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  projectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  projectDescription: {
    fontSize: 13,
  },
  progressBar: {
    marginVertical: 4,
  },
  projectFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  badgeText: {
    fontSize: 12,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "500",
  },
  tapToRemove: {
    fontSize: 12,
    fontStyle: "italic",
    textAlign: "center",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
  },
});
