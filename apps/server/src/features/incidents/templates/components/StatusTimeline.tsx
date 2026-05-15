import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type { IncidentWithDetails } from "../types";
import { C, STATUS_COLORS, s } from "./styles";

interface StatusTimelineProps {
  incident: IncidentWithDetails;
}

const STEPS = [
  { key: "OPEN", label: "Open", field: "createdAt" },
  { key: "DISPATCHED", label: "Dispatched", field: "dispatched" },
  { key: "ON_SCENE", label: "On Scene", field: "onScene" },
  { key: "CLEARED", label: "Cleared", field: "cleared" },
  { key: "CLOSED", label: "Closed", field: "cleared" },
] as const;

const STATUS_INDEX: Record<string, number> = {
  OPEN: 0,
  DISPATCHED: 1,
  ON_SCENE: 2,
  CLEARED: 3,
  CLOSED: 4,
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  step: {
    alignItems: "center",
    width: "19%",
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  circleText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  stepLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  stepTime: {
    fontSize: 7,
    color: C.gray.medium,
    textAlign: "center",
    marginTop: 1,
  },
});

function formatShortDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function StatusTimeline({ incident }: StatusTimelineProps) {
  const currentIndex = STATUS_INDEX[incident.status] ?? 0;

  return (
    <View>
      <Text style={s.sectionTitle}>Status Timeline</Text>
      <View style={styles.container}>
        {STEPS.map((step, i) => {
          const reached = i <= currentIndex;
          const colors = reached
            ? (STATUS_COLORS[step.key] ?? {
                bg: C.gray.light,
                text: C.gray.medium,
              })
            : { bg: C.gray.light, text: C.gray.medium };
          const timestamp = incident[step.field];

          return (
            <View key={step.key} style={styles.step}>
              <View style={[styles.circle, { backgroundColor: colors.bg }]}>
                <Text style={[styles.circleText, { color: colors.text }]}>
                  {i + 1}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  { color: reached ? colors.text : C.gray.medium },
                ]}
              >
                {step.label}
              </Text>
              <Text style={styles.stepTime}>
                {reached ? formatShortDate(timestamp) : ""}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
