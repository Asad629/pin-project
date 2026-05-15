import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import { useCallback, useMemo } from "react";
import AllInstancesList from "src/features/series/AllInstancesList";
import { ScheduleOverviewCard } from "src/shared/components/series";
import { formatRecurrenceSummary } from "src/shared/recurringPins";
import { useTimezone } from "src/stores/tenantStore";

export default function AllInstancesScreen() {
  const router = useRouter();
  const timezone = useTimezone();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails } = usePinDetails(pinId);

  const recurrence = pinDetails?.recurrence;

  const scheduleSummary = useMemo(() => {
    if (!recurrence) return "";
    return formatRecurrenceSummary(recurrence, false, true, timezone) || "";
  }, [recurrence, timezone]);

  const handleInstancePress = useCallback(
    (instancePinId: string) => {
      router.dismiss(2);
      router.replace(`/(protected)/pins/${instancePinId}`);
    },
    [router],
  );

  const headerContent =
    pinDetails && recurrence ? (
      <ScheduleOverviewCard
        basePin={pinDetails}
        recurrence={recurrence}
        scheduleSummary={scheduleSummary}
      />
    ) : undefined;

  return (
    <AllInstancesList
      recurrenceId={recurrence?.id || ""}
      frequency={recurrence?.frequency || ""}
      onInstancePress={handleInstancePress}
      currentPinId={pinId}
      headerContent={headerContent}
    />
  );
}
