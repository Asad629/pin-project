import { Feather } from "@expo/vector-icons";
import type { Project } from "@pin/contracts/entities";
import { Link, useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { formatDueDateOnly } from "shared/utils";
import { calculateProjectProgress } from "src/features/project/utils/calculateProjectProgress";
import { useFollowedProjects } from "src/hooks/projects";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

const MAX_VISIBLE_ITEMS = 5;

const ProjectRow = ({ project }: { project: Project }) => {
  const Colors = useThemeColors();
  const total = project.totalPins ?? 0;
  const complete = project.totalCompletePins ?? 0;
  const progress = calculateProjectProgress(complete, total);
  const due = formatDueDateOnly(project.targetDate);

  return (
    <Link href={`/projects/${project.id}`} asChild>
      <TouchableOpacity
        style={styles.row}
        onPress={() => mixpanel.track("Your Projects Item Clicked")}
      >
        <View style={styles.rowLeft}>
          <View
            style={[styles.iconBox, { backgroundColor: Colors.purple.light }]}
          >
            <Feather name="folder" size={16} color={Colors.purple.medium} />
          </View>
          <View style={styles.rowContent}>
            <Text
              style={[styles.title, { color: Colors.ui.text }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {project.title}
            </Text>
            <View style={styles.metaRow}>
              <Text
                style={[styles.metaText, { color: Colors.ui.textSecondary }]}
              >
                {complete}/{total} pins
              </Text>
              {due ? (
                <Text
                  style={[styles.metaText, { color: Colors.ui.textSecondary }]}
                >
                  · Due {due}
                </Text>
              ) : null}
            </View>
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: Colors.ui.border },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor:
                      progress === 100
                        ? Colors.green.medium
                        : Colors.purple.medium,
                  },
                ]}
              />
            </View>
          </View>
        </View>
        <Feather
          name="chevron-right"
          size={16}
          color={Colors.ui.textSecondary}
        />
      </TouchableOpacity>
    </Link>
  );
};

const YourProjects = () => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const router = useRouter();
  const { data, isLoading } = useFollowedProjects(MAX_VISIBLE_ITEMS);
  const projects = data?.data ?? [];
  const totalActive = data?.meta?.totalActive ?? projects.length;
  const hasMore = totalActive > MAX_VISIBLE_ITEMS;

  if (isLoading && projects.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: Colors.ui.text }]}>
          Your Projects
        </Text>
        {totalActive > 0 ? (
          <View
            style={[
              styles.countBadge,
              { backgroundColor: Colors.purple.medium },
            ]}
          >
            <Text style={styles.countBadgeText}>{totalActive}</Text>
          </View>
        ) : null}
      </View>
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        {projects.length === 0 ? (
          <Text style={[styles.empty, { color: Colors.ui.textSecondary }]}>
            Projects you follow will show up here.
          </Text>
        ) : (
          <FlatList
            data={projects}
            renderItem={({ item }) => <ProjectRow project={item} />}
            keyExtractor={(item, index) => item.id ?? String(index)}
            ItemSeparatorComponent={() => (
              <View
                style={[
                  styles.separator,
                  {
                    backgroundColor: isDark
                      ? Colors.ui.border
                      : Colors.gray.dividerLight,
                  },
                ]}
              />
            )}
            scrollEnabled={false}
          />
        )}
      </View>
      {hasMore ? (
        <TouchableOpacity
          style={[styles.seeAllButton, { backgroundColor: Colors.ui.card }]}
          onPress={() => {
            mixpanel.track("Your Projects See All Clicked", { totalActive });
            router.push("/projects");
          }}
        >
          <Text style={[styles.seeAllText, { color: Colors.ui.text }]}>
            See all projects
          </Text>
          <Feather name="chevron-right" size={18} color={Colors.ui.text} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default YourProjects;

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  countBadge: {
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countBadgeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "white",
  },
  card: {
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  empty: {
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 22,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    gap: 10,
  },
  rowLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowContent: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 2,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  separator: {
    height: 1,
  },
  seeAllButton: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
