import { useLocalSearchParams } from "expo-router";
import { Activity } from "src/features/project";

export default function ProjectLogsScreen() {
  const { id: projectId } = useLocalSearchParams<{ id: string }>();
  return <Activity projectId={projectId} />;
}
