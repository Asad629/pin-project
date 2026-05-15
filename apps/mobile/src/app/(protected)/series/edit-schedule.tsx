import { useLocalSearchParams, useRouter } from "expo-router";
import { Spinner } from "shared/components";
import EditScheduleForm from "src/features/series/EditScheduleForm";
import { useSeriesDetails } from "src/hooks/series";

export default function SeriesEditScheduleScreen() {
  const router = useRouter();
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const { series, refetch } = useSeriesDetails(seriesId);

  if (!series) {
    return <Spinner />;
  }

  return (
    <EditScheduleForm
      recurrenceData={series}
      onSaved={() => {
        refetch();
        router.back();
      }}
      onCancel={() => router.back()}
    />
  );
}
