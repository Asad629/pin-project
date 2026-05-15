import type { Project } from "@pin/contracts/entities";
import type { ProjectStatus } from "@pin/contracts/projects";
import { router, Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Spinner } from "shared/components";
import { ProjectCard, ProjectsFiltersBottomSheet } from "src/features/project";
import ProjectsHeader from "src/features/project/ProjectsHeader";
import { useProjectsList } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

const DEFAULT_STATUS: ProjectStatus = "ACTIVE";

export default function ProjectsScreen() {
  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<ProjectStatus>(DEFAULT_STATUS);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [filtersVisible, setFiltersVisible] = useState<boolean>(false);

  const {
    projects,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    totalActive,
    totalCompleted,
  } = useProjectsList({ status });

  const totalCount = status === "ACTIVE" ? totalActive : totalCompleted;

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Projects List" });
  }, []);

  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const showOverlaySpinner = isFetching && !refreshing && !isFetchingNextPage;

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const hasActiveFilters = status !== DEFAULT_STATUS;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerShadowVisible: false,
          header: () => (
            <View
              style={{
                backgroundColor: Colors.ui.background,
                paddingTop: insets.top,
              }}
            >
              <ProjectsHeader
                onFiltersPress={() => setFiltersVisible(true)}
                hasActiveFilters={hasActiveFilters}
                filterCount={hasActiveFilters ? 1 : 0}
              />
            </View>
          ),
        }}
      />
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <View style={styles.content}>
          {showOverlaySpinner && <Spinner overlay />}
          <FlatList<Project>
            data={projects || []}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                progressViewOffset={15}
              />
            }
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              !isFetching ? (
                <View style={styles.emptyContainer}>
                  <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
                    No {status === "ACTIVE" ? "active" : "completed"} projects
                    yet
                  </Text>
                  <Text
                    style={[
                      styles.emptyText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {status === "ACTIVE"
                      ? "Create a project to organize related work in one place."
                      : "Completed projects will appear here once they are closed."}
                  </Text>
                </View>
              ) : null
            }
            renderItem={({ item }) => (
              <ProjectCard
                item={item}
                onPress={() => router.push(`/(protected)/projects/${item.id}`)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
          />
        </View>
      </View>

      <ProjectsFiltersBottomSheet
        isVisible={filtersVisible}
        onDismiss={() => setFiltersVisible(false)}
        status={status}
        onStatusChange={(next) => {
          mixpanel.track("Projects Filter Changed", { status: next });
          setStatus(next);
        }}
        totalCount={totalCount ?? 0}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 160,
  },
  separator: {
    height: 10,
  },
  emptyContainer: {
    marginTop: 48,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
