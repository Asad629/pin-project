import NewPinAssigneeSelector from "src/features/create-pin/components/NewPinAssigneeSelector";
import type { PinAssignee } from "src/stores/newPinStore";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";

export default function SeriesSelectAssigneeScreen() {
  const state = useNewSeriesState();
  const actions = useNewSeriesActions();

  return (
    <NewPinAssigneeSelector
      onAssigneeSelected={(assignee: PinAssignee) =>
        actions.setAssignee(assignee)
      }
      activeAssigneeId={
        state.assignee?.user?.id || state.assignee?.department?.id
      }
    />
  );
}
