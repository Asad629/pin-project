import { Feather } from "@expo/vector-icons";
import type { Project } from "@pin/contracts/entities";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ProgressBar from "shared/components/ProgressBar";
import { formatDueDateOnly } from "shared/utils";
import { useThemeColors } from "src/hooks/useThemeColors";
import { calculateProjectProgress } from "../utils/calculateProjectProgress";

interface ProjectCardProps {
  item: Project;
  onPress?: () => void;
  onClear?: () => void;
}

const ProjectCard = ({ item, onPress, onClear }: ProjectCardProps) => {
  const Colors = useThemeColors();
  const targetDateString = formatDueDateOnly(item.targetDate);
  const totalPins = item.totalPins ?? 0;
  const totalCompletePins = item.totalCompletePins ?? 0;
  const totalProgress = calculateProjectProgress(totalCompletePins, totalPins);
  const isCompleted = item.status === "COMPLETED";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: Colors.ui.card,
          borderColor: Colors.ui.border,
          opacity: pressed ? 0.96 : 1,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.dueText, { color: Colors.ui.textSecondary }]}>
          {targetDateString ? `Due ${targetDateString}` : "No due date"}
        </Text>

        <View style={styles.headerActions}>
          {onClear ? (
            <Pressable
              onPress={onClear}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={styles.clearButton}
            >
              <Feather name="x" size={14} color={Colors.red.dark} />
            </Pressable>
          ) : null}

          {onPress ? (
            <Feather
              name="chevron-right"
              size={16}
              color={Colors.ui.textSecondary}
            />
          ) : null}
        </View>
      </View>

      <Text style={[styles.title, { color: Colors.ui.text }]} numberOfLines={2}>
        {item.title}
      </Text>

      {item.description ? (
        <Text
          style={[styles.description, { color: Colors.ui.textSecondary }]}
          numberOfLines={2}
        >
          {item.description}
        </Text>
      ) : null}

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text
            style={[styles.progressLabel, { color: Colors.ui.textSecondary }]}
          >
            Progress
          </Text>
          <Text style={[styles.progressValue, { color: Colors.ui.text }]}>
            {totalProgress}%
          </Text>
        </View>
        <ProgressBar
          total={totalPins}
          totalCompleted={totalCompletePins}
          style={styles.progressBar}
        />
      </View>

      <View style={styles.footer}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isCompleted
                ? Colors.green.light
                : Colors.blue.light,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: isCompleted ? Colors.green.dark : Colors.blue.dark },
            ]}
          >
            {isCompleted ? "Completed" : "Active"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

export default ProjectCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: "auto",
  },
  dueText: {
    fontSize: 13,
  },
  clearButton: {
    padding: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  progressSection: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  progressValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressBar: {
    marginVertical: 0,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  footerText: {
    fontSize: 13,
  },
});
