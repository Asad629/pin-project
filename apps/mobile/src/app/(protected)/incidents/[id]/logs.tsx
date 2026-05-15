import { useLocalSearchParams } from "expo-router";
import { Logs } from "src/features/incident-details/tabs";

export default function IncidentLogsScreen() {
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  return <Logs incidentId={incidentId} />;
}
