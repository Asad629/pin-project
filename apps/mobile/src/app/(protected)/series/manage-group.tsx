import { useLocalSearchParams, useRouter } from "expo-router";
import ManageGroupForm from "src/features/series/ManageGroupForm";
import { useSeriesDetails } from "src/hooks/series";

export default function SeriesManageGroupScreen() {
  const router = useRouter();
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const { series, isLoading } = useSeriesDetails(seriesId);

  return (
    <ManageGroupForm
      recurrenceId={seriesId}
      currentGroupId={series?.pinGroup?.id || null}
      referencePinId={series?.referencePinId || ""}
      isLoading={isLoading}
      onSaved={() => router.back()}
    />
  );
}
