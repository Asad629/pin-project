import { useLocalSearchParams } from "expo-router";
import { Logs } from "src/features/pin-details/tabs";

export default function PinLogsScreen() {
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  return <Logs pinId={pinId} />;
}
