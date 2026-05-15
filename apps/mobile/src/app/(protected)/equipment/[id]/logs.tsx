import { useLocalSearchParams } from "expo-router";
import EquipmentLogs from "src/features/equipment/details/tabs/EquipmentLogs";

export default function EquipmentLogsScreen() {
  const { id: equipmentId } = useLocalSearchParams<{ id: string }>();
  return <EquipmentLogs equipmentId={equipmentId} />;
}
