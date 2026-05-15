import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import { Spinner } from "shared/components";
import EditScheduleForm from "src/features/series/EditScheduleForm";

export default function EditScheduleScreen() {
  const router = useRouter();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails, refetch } = usePinDetails(pinId);

  if (!pinDetails?.recurrence) {
    return <Spinner />;
  }

  return (
    <EditScheduleForm
      recurrenceData={pinDetails.recurrence}
      onSaved={() => {
        refetch();
        router.back();
      }}
      onCancel={() => router.back()}
    />
  );
}
