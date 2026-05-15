import { useLocalSearchParams, useRouter } from "expo-router";
import { Spinner } from "shared/components";
import EndSeriesForm from "src/features/series/EndSeriesForm";
import { useSeriesDetails } from "src/hooks/series";
import { getSeriesStatus } from "src/shared/recurringPins";

export default function SeriesEndSeriesScreen() {
  const router = useRouter();
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const { series, refetch } = useSeriesDetails(seriesId);

  if (!series) {
    return <Spinner />;
  }

  return (
    <EndSeriesForm
      recurrenceId={seriesId}
      isAlreadyEnded={getSeriesStatus(series).isEnded}
      onEnded={() => {
        refetch();
        router.back();
      }}
      onCancel={() => router.back()}
    />
  );
}
