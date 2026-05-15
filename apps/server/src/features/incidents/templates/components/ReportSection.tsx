import { getFullName } from "@/utils/name";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type {
  IncidentReportPersonData,
  IncidentReportWithRelations,
} from "../types";
import { C, s } from "./styles";

interface ReportSectionProps {
  report: IncidentReportWithRelations;
}

const styles = StyleSheet.create({
  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginTop: 20,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: C.gray.light,
  },
  reportTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: C.gray.darkest,
  },
  reportMeta: {
    fontSize: 8,
    color: C.gray.medium,
  },
  subSection: {
    marginTop: 10,
    marginBottom: 4,
  },
  subTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: C.gray.darker,
    marginBottom: 4,
  },
  narrative: {
    fontSize: 10,
    color: C.gray.darker,
    lineHeight: 1.5,
  },
  boolRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: C.gray.light,
  },
  boolLabel: {
    fontSize: 9,
    color: C.gray.darker,
  },
  boolValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
});

const ROLE_LABELS: Record<string, string> = {
  REPORTER: "Reporter",
  INJURED_PARTY: "Injured Party",
  WITNESS: "Witness",
  SUSPECT: "Suspect",
  OTHER: "Other",
};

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

function BoolField({ label, value }: { label: string; value: boolean }) {
  return (
    <View style={styles.boolRow}>
      <Text style={styles.boolLabel}>{label}</Text>
      <Text
        style={[
          styles.boolValue,
          { color: value ? C.green.medium : C.gray.medium },
        ]}
      >
        {value ? "Yes" : "No"}
      </Text>
    </View>
  );
}

function PersonRow({ person }: { person: IncidentReportPersonData }) {
  return (
    <View style={s.tableRow}>
      <Text style={[s.tableCell, { width: "20%" }]}>
        {ROLE_LABELS[person.role] ?? person.role}
      </Text>
      <Text style={[s.tableCell, { width: "25%" }]}>{person.name}</Text>
      <Text style={[s.tableCell, { width: "20%" }]}>{person.phone ?? "-"}</Text>
      <Text style={[s.tableCell, { width: "20%" }]}>{person.email ?? "-"}</Text>
      <Text style={[s.tableCell, { width: "15%" }]}>
        {person.otherInformation ?? "-"}
      </Text>
    </View>
  );
}

function hasVehicleInfo(report: IncidentReportWithRelations): boolean {
  return !!(
    report.vehicleDescription ||
    report.vehicleState ||
    report.vehiclePlateNumber
  );
}

function hasPropertyDamage(report: IncidentReportWithRelations): boolean {
  return !!(report.propertyDamageItems || report.propertyDamageValue);
}

export function ReportSection({ report }: ReportSectionProps) {
  return (
    <View break>
      <View style={styles.reportHeader}>
        <Text style={styles.reportTitle}>Report #{report.reportNumber}</Text>
        <Text style={styles.reportMeta}>
          By {getFullName(report.createdBy)} | {formatDate(report.createdAt)}
        </Text>
      </View>

      {report.incidentDetails && (
        <View style={styles.subSection}>
          <Text style={styles.subTitle}>Incident Details</Text>
          <Text style={styles.narrative}>{report.incidentDetails}</Text>
        </View>
      )}

      {report.timeOfIncident && (
        <View style={s.row}>
          <View style={s.col2}>
            <Text style={s.label}>Time of Incident</Text>
            <Text style={s.value}>{formatDate(report.timeOfIncident)}</Text>
          </View>
        </View>
      )}

      {report.persons.length > 0 && (
        <View style={styles.subSection}>
          <Text style={styles.subTitle}>Persons Involved</Text>
          <View style={s.tableHeader}>
            <Text style={[s.tableCellHeader, { width: "20%" }]}>Role</Text>
            <Text style={[s.tableCellHeader, { width: "25%" }]}>Name</Text>
            <Text style={[s.tableCellHeader, { width: "20%" }]}>Phone</Text>
            <Text style={[s.tableCellHeader, { width: "20%" }]}>Email</Text>
            <Text style={[s.tableCellHeader, { width: "15%" }]}>Other</Text>
          </View>
          {report.persons.map((person) => (
            <PersonRow key={person.id} person={person} />
          ))}
        </View>
      )}

      <View style={styles.subSection}>
        <Text style={styles.subTitle}>Evidence & Response</Text>
        <BoolField
          label="CCTV Footage Bookmarked"
          value={report.cctvFootageBookmarked}
        />
        <BoolField
          label="Law Enforcement Needed"
          value={report.lawEnforcementNeeded}
        />
        <BoolField
          label="Trespass Notice Issued"
          value={report.trespassNoticeIssued}
        />
        {report.partiesNotified && (
          <View style={styles.boolRow}>
            <Text style={styles.boolLabel}>Parties Notified</Text>
            <Text style={[styles.boolValue, { color: C.gray.darkest }]}>
              {report.partiesNotified}
            </Text>
          </View>
        )}
      </View>

      {hasVehicleInfo(report) && (
        <View style={styles.subSection}>
          <Text style={styles.subTitle}>Vehicle Information</Text>
          <View style={s.row}>
            {report.vehicleDescription && (
              <View style={s.col3}>
                <Text style={s.label}>Description</Text>
                <Text style={s.value}>{report.vehicleDescription}</Text>
              </View>
            )}
            {report.vehicleState && (
              <View style={s.col3}>
                <Text style={s.label}>State</Text>
                <Text style={s.value}>{report.vehicleState}</Text>
              </View>
            )}
            {report.vehiclePlateNumber && (
              <View style={s.col3}>
                <Text style={s.label}>Plate Number</Text>
                <Text style={s.value}>{report.vehiclePlateNumber}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {hasPropertyDamage(report) && (
        <View style={styles.subSection}>
          <Text style={styles.subTitle}>Property Damage</Text>
          <View style={s.row}>
            {report.propertyDamageItems && (
              <View style={s.col2}>
                <Text style={s.label}>Items Damaged</Text>
                <Text style={s.value}>{report.propertyDamageItems}</Text>
              </View>
            )}
            {report.propertyDamageValue && (
              <View style={s.col2}>
                <Text style={s.label}>Estimated Value</Text>
                <Text style={s.value}>{report.propertyDamageValue}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {(report.transportedToHospital || report.signedRMA) && (
        <View style={styles.subSection}>
          <Text style={styles.subTitle}>Medical</Text>
          <BoolField
            label="Transported to Hospital"
            value={report.transportedToHospital}
          />
          <BoolField label="Signed RMA" value={report.signedRMA} />
        </View>
      )}

      {(report.officerName || report.officerBadgeNumber) && (
        <View style={styles.subSection}>
          <Text style={styles.subTitle}>Reporting Officer</Text>
          <View style={s.row}>
            {report.officerName && (
              <View style={s.col2}>
                <Text style={s.label}>Officer Name</Text>
                <Text style={s.value}>{report.officerName}</Text>
              </View>
            )}
            {report.officerBadgeNumber && (
              <View style={s.col2}>
                <Text style={s.label}>Badge Number</Text>
                <Text style={s.value}>{report.officerBadgeNumber}</Text>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}
