import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const EmptyNotifications = () => {
  const Colors = useThemeColors();

  return (
    <View
      style={[styles.emptyContainer, { backgroundColor: Colors.ui.background }]}
    >
      <View
        style={[styles.emptyIcon, { backgroundColor: Colors.iconBg.orange }]}
      >
        <Feather name="bell" size={30} color={Colors.orange.medium} />
      </View>
      <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
        No new notifications
      </Text>
      <Text style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}>
        Updates to work you are assigned{"\n"}and following will appear here.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: "center",
    paddingTop: 80,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 20,
  },
});

export default EmptyNotifications;
