import { Feather, Ionicons } from "@expo/vector-icons";
import type { TimelineEntry } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";
import isToday from "dayjs/plugin/isToday";
import isTomorrow from "dayjs/plugin/isTomorrow";
import { useSeriesTimeline } from "hooks/series";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DepartmentIcon, Spinner, UserAvatar } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { formatFrequencyLabel } from "src/shared/recurringPins";

dayjs.extend(isToday);
dayjs.extend(isTomorrow);

interface TimelineSection {
  title: string;
  data: TimelineEntry[];
}

export const groupTimelineByDate = (
  entries: TimelineEntry[],
): TimelineSection[] => {
  const groups: Record<string, TimelineEntry[]> = {};

  for (const entry of entries) {
    const date = dayjs(entry.date);
    let label: string;

    if (date.isToday()) {
      label = "Today";
    } else if (date.isTomorrow()) {
      label = "Tomorrow";
    } else if (date.isBefore(dayjs().add(7, "day"))) {
      label = date.format("dddd");
    } else if (date.isSame(dayjs(), "month")) {
      label = `Rest of ${date.format("MMMM")}`;
    } else {
      label = date.format("MMMM YYYY");
    }

    if (!groups[label]) {
      groups[label] = [];
    }
    groups[label].push(entry);
  }

  return Object.entries(groups).map(([title, data]) => ({ title, data }));
};

interface TimelineItemProps {
  item: TimelineEntry;
  onPress: () => void;
}

export const TimelineItem = ({ item, onPress }: TimelineItemProps) => {
  const Colors = useThemeColors();
  const date = dayjs(item.date);
  const isThisWeek = date.isBefore(dayjs().add(7, "day"));
  const timeText = isThisWeek ? date.format("h:mm A") : date.format("MMM D");
  const frequencyLabel =
    formatFrequencyLabel(item.frequency as RecurrenceFrequency) ||
    item.frequency;

  return (
    <TouchableOpacity
      style={[styles.timelineItem, { backgroundColor: Colors.ui.card }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={styles.timelineBody}>
        <View style={styles.timelineTitleRow}>
          {item.assignee ? (
            <UserAvatar
              user={item.assignee}
              size={20}
              textStyle={{ fontSize: 8 }}
              borderRadius={6}
            />
          ) : item.department ? (
            <DepartmentIcon
              department={item.department}
              containerSize={20}
              size={10}
              containerStyle={{ borderRadius: 6 }}
            />
          ) : null}
          <Text
            style={[styles.timelineTitle, { color: Colors.ui.text }]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
        </View>
        <View style={styles.timelineMeta}>
          <View
            style={[
              styles.timelineMetaIconContainer,
              {
                borderColor: Colors.ui.border,
                backgroundColor: Colors.ui.separator,
              },
            ]}
          >
            <Feather
              name="calendar"
              size={10}
              color={Colors.ui.textSecondary}
            />
          </View>
          <Text
            style={[styles.timelineTime, { color: Colors.ui.textSecondary }]}
          >
            {timeText}
          </Text>
          <Feather name="repeat" size={12} color={Colors.purple.medium} />
          <Text
            style={[styles.timelineFrequency, { color: Colors.purple.medium }]}
          >
            {frequencyLabel}
          </Text>
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={16}
        color={Colors.ui.textSecondary}
      />
    </TouchableOpacity>
  );
};

interface TimelineTabProps {
  onSeriesPress: (recurrenceId: string) => void;
  frequencyFilter?: RecurrenceFrequency | null;
  departmentIds?: string[];
  onFilteredCountChange?: (count: number) => void;
  onFetchingChange?: (isFetching: boolean) => void;
}

export default function TimelineTab({
  onSeriesPress,
  frequencyFilter,
  departmentIds,
  onFilteredCountChange,
  onFetchingChange,
}: TimelineTabProps) {
  const Colors = useThemeColors();
  const frequencyParam = useMemo(
    () => (frequencyFilter ? [frequencyFilter] : undefined),
    [frequencyFilter],
  );
  const { timeline, totalCount, isLoading, isFetching, refresh } =
    useSeriesTimeline({ frequency: frequencyParam, departmentIds });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    onFilteredCountChange?.(totalCount);
  }, [totalCount, onFilteredCountChange]);

  useEffect(() => {
    onFetchingChange?.(isFetching);
  }, [isFetching, onFetchingChange]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const hasAnyFilter =
    !!frequencyFilter || (departmentIds && departmentIds.length > 0);

  const timelineSections = useMemo(
    () => groupTimelineByDate(timeline),
    [timeline],
  );

  const collapsedRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current && timelineSections.length > 0) {
      collapsedRef.current = new Set(timelineSections.map((s) => s.title));
      initializedRef.current = true;
      forceUpdate((n) => n + 1);
    }
  }, [timelineSections]);
  const [, forceUpdate] = useState(0);

  const toggleSection = useCallback((title: string) => {
    const set = collapsedRef.current;
    if (set.has(title)) {
      set.delete(title);
    } else {
      set.add(title);
    }
    forceUpdate((n) => n + 1);
  }, []);

  const visibleSections = useMemo(
    () =>
      timelineSections.map((section) => ({
        ...section,
        data: collapsedRef.current.has(section.title) ? [] : section.data,
      })),
    [timelineSections, collapsedRef.current.size],
  );

  if (isLoading) {
    return <Spinner />;
  }

  if (timelineSections.length === 0 && !hasAnyFilter) {
    return (
      <View style={styles.emptyState}>
        <Feather name="calendar" size={40} color={Colors.ui.textSecondary} />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          No upcoming occurrences
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
        >
          Active recurring pins will show projected occurrences here
        </Text>
      </View>
    );
  }

  if (timelineSections.length === 0 && hasAnyFilter) {
    return (
      <View style={styles.emptyState}>
        <Feather name="filter" size={40} color={Colors.ui.textSecondary} />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          No matching occurrences
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
        >
          Try adjusting your filters
        </Text>
      </View>
    );
  }

  return (
    <SectionList
      sections={visibleSections}
      keyExtractor={(item, index) =>
        `${item.recurrenceId}-${item.date}-${index}`
      }
      renderItem={({ item }) => (
        <TimelineItem
          item={item}
          onPress={() => onSeriesPress(item.recurrenceId)}
        />
      )}
      renderSectionHeader={({ section }) => {
        const isCollapsed = collapsedRef.current.has(section.title);
        const count =
          timelineSections.find((s) => s.title === section.title)?.data
            .length ?? 0;
        return (
          <TouchableOpacity
            style={[
              styles.sectionHeader,
              { backgroundColor: Colors.ui.background },
            ]}
            onPress={() => toggleSection(section.title)}
            activeOpacity={0.6}
          >
            <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
              {section.title}
              <Text
                style={[
                  styles.sectionHeaderCount,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {" "}
                ({count})
              </Text>
            </Text>
            <Ionicons
              name={isCollapsed ? "chevron-forward" : "chevron-down"}
              size={16}
              color={Colors.ui.textSecondary}
            />
          </TouchableOpacity>
        );
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      contentContainerStyle={styles.listContent}
      stickySectionHeadersEnabled
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120,
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionHeaderText: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  sectionHeaderCount: {
    fontWeight: "400",
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    padding: 14,
    marginBottom: 6,
    gap: 12,
  },
  timelineBody: {
    flex: 1,
    gap: 6,
  },
  timelineTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timelineTitle: {
    fontSize: 15,
    flex: 1,
  },
  timelineMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timelineMetaIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  timelineTime: {
    fontSize: 12,
    fontWeight: "500",
  },
  timelineFrequency: {
    fontSize: 12,
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
});
