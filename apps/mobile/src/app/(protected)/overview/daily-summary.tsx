import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function DailySummaryRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/(protected)/(tabs)/(overview)");
    setTimeout(() => {
      router.push("/(protected)/(tabs)/(overview)/daily-summary");
    }, 0);
  }, []);

  return null;
}
