import { useLocalSearchParams } from "expo-router";
import { Spinner } from "shared/components";
import CloneSeriesForm from "src/features/series/CloneSeriesForm";
import { useSeriesDetails } from "src/hooks/series";

export default function SeriesCloneSeriesScreen() {
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const { series } = useSeriesDetails(seriesId);

  if (!series) {
    return <Spinner />;
  }

  return (
    <CloneSeriesForm
      series={series}
      selectLocationRoute="/series/select-location"
      selectAssigneeRoute="/series/select-assignee"
      selectEquipmentRoute="/series/select-equipment"
    />
  );
}
