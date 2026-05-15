import { useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import ManageGroupForm from "src/features/series/ManageGroupForm";

export default function ManageGroupScreen() {
  const router = useRouter();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails, isLoading } = usePinDetails(pinId);

  return (
    <ManageGroupForm
      recurrenceId={pinDetails?.recurrence?.id || ""}
      currentGroupId={pinDetails?.pinGroup?.id || null}
      referencePinId={pinId}
      isLoading={isLoading}
      onSaved={() => router.back()}
    />
  );
}
