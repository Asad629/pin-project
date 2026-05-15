import * as Haptics from "expo-haptics";
import { StyleSheet } from "react-native";
import { SegmentedTabBar, type TabOption } from "shared/components/ui";
import { mixpanel } from "src/mixpanel";

export type RecurrenceFilter = "non-recurring" | "recurring";

interface DueSoonHeaderProps {
  activeFilter: RecurrenceFilter;
  onFilterChange: (filter: RecurrenceFilter) => void;
  counts: {
    all: number;
    nonRecurring: number;
    recurring: number;
  };
}

export default function DueSoonHeader({
  activeFilter,
  onFilterChange,
  counts,
}: DueSoonHeaderProps) {
  const handleFilterChange = (filter: RecurrenceFilter) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    mixpanel.track("Due Soon Filter Changed", { filter });
    onFilterChange(filter);
  };

  const options: TabOption[] = [
    {
      value: "non-recurring",
      label: "Non-recurring",
      badgeCount: counts.nonRecurring,
    },
    {
      value: "recurring",
      label: "Recurring",
      badgeCount: counts.recurring,
    },
  ];

  return (
    <SegmentedTabBar
      options={options}
      value={activeFilter}
      onValueChange={(value) => handleFilterChange(value as RecurrenceFilter)}
      showBadges
      showZeroBadges
      containerStyle={styles.segmentedTabBar}
    />
  );
}

const styles = StyleSheet.create({
  segmentedTabBar: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 10,
    marginTop: 2,
  },
});
