import { StyleSheet } from "react-native";

const instanceCardStyles = StyleSheet.create({
  instanceItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  instanceContent: {
    flex: 1,
  },
  instanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  instanceDate: {
    fontSize: 15,
    fontWeight: "600",
  },
  instanceStatus: {
    fontSize: 13,
  },
});

export default instanceCardStyles;
