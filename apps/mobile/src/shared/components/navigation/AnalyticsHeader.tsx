import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useAuth } from "src/contexts/SessionContext";
import { useThemeColors } from "src/hooks/useThemeColors";

export const AnalyticsHeader = () => {
  const { user } = useAuth();
  const colors = useThemeColors();

  if (user?.role.scope !== "ALL") {
    return null;
  }

  return (
    <View style={styles.container}>
      <Link href="/(protected)/(tabs)/more/analytics" asChild>
        <TouchableOpacity>
          <Ionicons
            name="analytics-outline"
            color={colors.gray.darkest}
            size={28}
          />
        </TouchableOpacity>
      </Link>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default AnalyticsHeader;
