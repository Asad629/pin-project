import { StyleSheet } from "@react-pdf/renderer";

export const C = {
  green: { medium: "#2E7D33", light: "#E8F5E8" },
  blue: { medium: "#0073FF", light: "#E5F1FF" },
  orange: { medium: "#F97316", light: "#FFF3E0" },
  red: { medium: "#DC2626", light: "#FEE2E2" },
  purple: { medium: "#8B5CF6", light: "#F3E8FF" },
  gray: {
    darkest: "#1E1F21",
    darker: "#50555c",
    dark: "#666666",
    medium: "#8E8E93",
    light: "#dedede",
    lightest: "#F9FAFB",
    background: "#F2F2F7",
  },
};

export const s = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: C.gray.darkest,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: C.gray.darkest,
    marginBottom: 8,
    marginTop: 20,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: C.gray.light,
  },
  label: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: C.gray.medium,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  value: {
    fontSize: 10,
    color: C.gray.darkest,
  },
  row: {
    flexDirection: "row" as const,
    marginBottom: 6,
  },
  col2: {
    width: "50%",
  },
  col3: {
    width: "33.33%",
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray.light,
    marginVertical: 12,
  },
  tableHeader: {
    flexDirection: "row" as const,
    backgroundColor: C.gray.lightest,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: C.gray.light,
  },
  tableRow: {
    flexDirection: "row" as const,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: C.gray.light,
  },
  tableCell: {
    fontSize: 9,
    color: C.gray.darkest,
  },
  tableCellHeader: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: C.gray.darker,
    textTransform: "uppercase" as const,
    letterSpacing: 0.3,
  },
});
