import { useLocalSearchParams } from "expo-router";
import { usePinDetails } from "hooks";
import { Spinner } from "shared/components";
import CloneSeriesForm from "src/features/series/CloneSeriesForm";

export default function CloneSeriesScreen() {
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails } = usePinDetails(pinId);

  if (!pinDetails) {
    return <Spinner />;
  }

  return (
    <CloneSeriesForm
      pinDetails={pinDetails}
      selectLocationRoute={`/pins/${pinId}/recurring-options/select-location`}
      selectAssigneeRoute={`/pins/${pinId}/recurring-options/select-assignee`}
      selectEquipmentRoute={`/pins/${pinId}/recurring-options/select-equipment`}
    />
  );
}
