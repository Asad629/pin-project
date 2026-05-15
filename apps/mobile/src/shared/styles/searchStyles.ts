import { StyleSheet } from "react-native";

export const searchStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 12,
    paddingBottom: 80,
    gap: 8,
  },
  loadingContainer: {
    paddingTop: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
