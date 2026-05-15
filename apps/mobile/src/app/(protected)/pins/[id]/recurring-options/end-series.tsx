import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import { Spinner } from "shared/components";
import EndSeriesForm from "src/features/series/EndSeriesForm";
import { getSeriesStatus } from "src/shared/recurringPins";

export default function EndSeriesScreen() {
  const router = useRouter();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails, refetch } = usePinDetails(pinId);

  const recurrenceData = pinDetails?.recurrence;

  if (!recurrenceData) {
    return <Spinner />;
  }

  return (
    <EndSeriesForm
      recurrenceId={recurrenceData.id}
      isAlreadyEnded={getSeriesStatus(recurrenceData).isEnded}
      onEnded={() => {
        refetch();
        router.back();
      }}
      onCancel={() => router.back()}
    />
  );
}
