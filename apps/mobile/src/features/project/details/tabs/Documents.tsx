import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { RefreshControl } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useMediaManager } from "src/hooks";
import { useProjectMedia } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { DocumentsList } from "../../components";

interface DocumentsTabProps {
  projectId: string;
}

interface DocSection {
  key: string;
  title: string;
  data: Media[];
  allMedia: Media[];
}

function SectionHeader({
  title,
  count,
  isCollapsed,
  onToggle,
}: {
  title: string;
  count: number;
  isCollapsed: boolean;
  onToggle: () => void;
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
    <TouchableOpacity
      onPress={onToggle}
      style={styles.sectionHeader}
      activeOpacity={0.7}
    >
      <View style={styles.sectionHeaderLeft}>
        <Animated.View style={animatedChevronStyle}>
          <Feather
            name="chevron-down"
            size={16}
            color={Colors.ui.textSecondary}
          />
        </Animated.View>
        <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
          {title}
        </Text>
      </View>
      <Text style={[styles.sectionCount, { color: Colors.ui.textSecondary }]}>
        {count}
      </Text>
    </TouchableOpacity>
  );
}

const Documents = ({ projectId }: DocumentsTabProps) => {
  const Colors = useThemeColors();
  const { media, updateProjectMedia, refetch, isRefetching } =
    useProjectMedia(projectId);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const mediaManager = useMediaManager({
    existingMedia: media,
    allowMultiple: true,
    onUploadComplete: async () => {},
    onRemove: () => {},
  });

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

  const handleRemoveMedia = async (mediaItem: Media) => {
    if (mediaItem?.id) {
      await updateProjectMedia({
        operation: "remove",
        mediaIds: [mediaItem.id],
      });
      await mediaManager.remove(mediaItem);
    }
  };

  const projectMedia = useMemo(
    () =>
      media?.filter(
        (m) => (m as Media & { source?: string }).source !== "pin",
      ) ?? [],
    [media],
  );

  const projectPinsMedia = useMemo(
    () =>
      media?.filter(
        (m) => (m as Media & { source?: string }).source === "pin",
      ) ?? [],
    [media],
  );

  const sections: DocSection[] = useMemo(
    () => [
      {
        key: "project",
        title: "Project Documents",
        allMedia: projectMedia,
        data: collapsedIds.has("project") ? [] : projectMedia,
      },
      {
        key: "pins",
        title: "From Pins",
        allMedia: projectPinsMedia,
        data: collapsedIds.has("pins") ? [] : projectPinsMedia,
      },
    ],
    [projectMedia, projectPinsMedia, collapsedIds],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: DocSection }) => (
      <SectionHeader
        title={section.title}
        count={section.allMedia.length}
        isCollapsed={collapsedIds.has(section.key)}
        onToggle={() => toggleCollapsed(section.key)}
      />
    ),
    [collapsedIds, toggleCollapsed],
  );

  const renderItem = useCallback(
    ({ item }: { item: Media; section: DocSection }) => (
      <View style={styles.itemContainer}>
        <DocumentsList
          media={[item]}
          handleDeleteDocument={handleRemoveMedia}
        />
      </View>
    ),
    [],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      contentContainerStyle={styles.listContent}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
      }
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
            No documents yet
          </Text>
          <Text style={[styles.emptyText, { color: Colors.ui.textSecondary }]}>
            Upload project documents or keep files attached to pins here.
          </Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: "500",
  },
  itemContainer: {
    marginBottom: 10,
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

export default Documents;
