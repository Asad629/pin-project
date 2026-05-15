import CustomMessage from "../components/CustomMessage";

export function createFilteredMessage(
  showLogsOnly: boolean,
  showUpdatesOnly: boolean,
  showMessagesOnly: boolean,
) {
  return function FilteredMessage() {
    return (
      <CustomMessage
        showLogsOnly={showLogsOnly}
        showUpdatesOnly={showUpdatesOnly}
        showMessagesOnly={showMessagesOnly}
      />
    );
  };
}
