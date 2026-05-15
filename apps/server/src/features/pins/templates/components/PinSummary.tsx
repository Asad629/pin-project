import { getFullName } from "@/utils/name";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type { PinWithDetails } from "../types";
import { C, PIN_STATUS_COLORS, s } from "./styles";

interface PinSummaryProps {
  pin: PinWithDetails;
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 0,
  },
  cell: {
    width: "33.33%",
    marginBottom: 10,
  },
  description: {
    fontSize: 10,
    color: C.gray.darker,
    lineHeight: 1.5,
    marginTop: 4,
  },
  urgentBadge: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#DC2626",
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    alignSelf: "flex-start",
  },
});

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PinSummary({ pin }: PinSummaryProps) {
  const statusColors = PIN_STATUS_COLORS[pin.status] ?? {
    bg: C.gray.lightest,
    text: C.gray.darker,
  };

  return (
    <View>
      <Text style={s.sectionTitle}>Pin Summary</Text>

      <View style={s.row}>
        <View style={{ width: "100%" }}>
          <Text style={s.label}>Title</Text>
          <Text
            style={[s.value, { fontSize: 13, fontFamily: "Helvetica-Bold" }]}
          >
            {pin.title}
          </Text>
        </View>
      </View>

      {pin.urgent && (
        <View style={{ marginBottom: 8 }}>
          <Text style={styles.urgentBadge}>PRIORITY</Text>
        </View>
      )}

      <View style={styles.grid}>
        <View style={styles.cell}>
          <Text style={s.label}>Status</Text>
          <Text
            style={[
              s.value,
              { color: statusColors.text, fontFamily: "Helvetica-Bold" },
            ]}
          >
            {pin.status.replace("_", " ")}
          </Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Department</Text>
          <Text style={s.value}>{pin.department?.name ?? "-"}</Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Assigned To</Text>
          <Text style={s.value}>
            {pin.assignee ? getFullName(pin.assignee) : "Unassigned"}
          </Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Reported By</Text>
          <Text style={s.value}>
            {pin.reportedBy ? getFullName(pin.reportedBy) : "-"}
          </Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Created</Text>
          <Text style={s.value}>{formatDate(pin.createdAt)}</Text>
        </View>

        {pin.dueDateTime && (
          <View style={styles.cell}>
            <Text style={s.label}>Due Date</Text>
            <Text style={s.value}>{formatDate(pin.dueDateTime)}</Text>
          </View>
        )}

        {pin.location && (
          <View style={styles.cell}>
            <Text style={s.label}>Location</Text>
            <Text style={s.value}>{pin.location.name}</Text>
          </View>
        )}

        {pin.equipment && (
          <View style={styles.cell}>
            <Text style={s.label}>Equipment</Text>
            <Text style={s.value}>{pin.equipment.name}</Text>
          </View>
        )}

        {pin.inventory && (
          <View style={styles.cell}>
            <Text style={s.label}>Inventory</Text>
            <Text style={s.value}>{pin.inventory.name}</Text>
          </View>
        )}

        {pin.pinGroup && (
          <View style={styles.cell}>
            <Text style={s.label}>Group</Text>
            <Text style={s.value}>{pin.pinGroup.title}</Text>
          </View>
        )}

        {pin.recurrence && (
          <View style={styles.cell}>
            <Text style={s.label}>Recurrence</Text>
            <Text style={s.value}>{pin.recurrence.frequency}</Text>
          </View>
        )}
      </View>

      {pin.description && (
        <View style={{ marginTop: 4 }}>
          <Text style={s.label}>Description</Text>
          <Text style={styles.description}>{pin.description}</Text>
        </View>
      )}
    </View>
  );
}
