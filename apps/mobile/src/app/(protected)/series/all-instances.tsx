import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import AllInstancesList from "src/features/series/AllInstancesList";
import { useSeriesDetails } from "src/hooks/series";

export default function SeriesAllInstancesScreen() {
  const router = useRouter();
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const { series } = useSeriesDetails(seriesId);

  const handleInstancePress = useCallback(
    (instancePinId: string) => {
      router.push(`/(protected)/pins/${instancePinId}`);
    },
    [router],
  );

  return (
    <AllInstancesList
      recurrenceId={seriesId}
      frequency={series?.frequency || ""}
      onInstancePress={handleInstancePress}
    />
  );
}
