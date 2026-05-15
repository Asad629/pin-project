import { getFullName } from "@/utils/name";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type { IncidentWithDetails } from "../types";
import { C, INCIDENT_TYPE_COLORS, STATUS_COLORS, s } from "./styles";

interface IncidentSummaryProps {
  incident: IncidentWithDetails;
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

export function IncidentSummary({ incident }: IncidentSummaryProps) {
  const typeColors = INCIDENT_TYPE_COLORS[incident.incidentType] ?? {
    bg: C.gray.lightest,
    text: C.gray.darker,
  };
  const statusColors = STATUS_COLORS[incident.status] ?? {
    bg: C.gray.lightest,
    text: C.gray.darker,
  };

  return (
    <View>
      <Text style={s.sectionTitle}>Incident Summary</Text>

      <View style={s.row}>
        <View style={{ width: "100%" }}>
          <Text style={s.label}>Title</Text>
          <Text
            style={[s.value, { fontSize: 13, fontFamily: "Helvetica-Bold" }]}
          >
            {incident.title}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.cell}>
          <Text style={s.label}>Type</Text>
          <Text
            style={[
              s.value,
              { color: typeColors.text, fontFamily: "Helvetica-Bold" },
            ]}
          >
            {incident.incidentType}
          </Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Status</Text>
          <Text
            style={[
              s.value,
              { color: statusColors.text, fontFamily: "Helvetica-Bold" },
            ]}
          >
            {incident.status}
          </Text>
        </View>

        {incident.incidentSubcategory && (
          <View style={styles.cell}>
            <Text style={s.label}>Subcategory</Text>
            <Text style={s.value}>{incident.incidentSubcategory}</Text>
          </View>
        )}

        <View style={styles.cell}>
          <Text style={s.label}>Time of Call</Text>
          <Text style={s.value}>{formatDate(incident.timeOfCall)}</Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Created</Text>
          <Text style={s.value}>{formatDate(incident.createdAt)}</Text>
        </View>

        <View style={styles.cell}>
          <Text style={s.label}>Reported By</Text>
          <Text style={s.value}>
            {incident.reportedBy ? getFullName(incident.reportedBy) : "-"}
          </Text>
        </View>

        {incident.location && (
          <View style={styles.cell}>
            <Text style={s.label}>Location</Text>
            <Text style={s.value}>{incident.location.name}</Text>
          </View>
        )}

        {incident.equipment && (
          <View style={styles.cell}>
            <Text style={s.label}>Equipment</Text>
            <Text style={s.value}>{incident.equipment.name}</Text>
          </View>
        )}
      </View>

      {incident.description && (
        <View style={{ marginTop: 4 }}>
          <Text style={s.label}>Description</Text>
          <Text style={styles.description}>{incident.description}</Text>
        </View>
      )}
    </View>
  );
}
