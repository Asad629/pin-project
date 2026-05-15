import { Feather } from "@expo/vector-icons";
import type { IncidentReportPersonRole } from "@pin/contracts/incidents";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useLayoutEffect, useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import UserAvatar from "shared/components/people/UserAvatar";
import { formatDateAtTime } from "shared/utils";
import { getFullName } from "shared/utils/name";
import useIncidentDetails from "src/hooks/incidents/useIncidentDetails";
import { useThemeColors } from "src/hooks/useThemeColors";

const ROLE_LABELS: Record<IncidentReportPersonRole, string> = {
  REPORTER: "Reporter",
  INJURED_PARTY: "Injured Party",
  WITNESS: "Witness",
  SUSPECT: "Suspect",
  OTHER: "Other",
};

export default function ViewReportScreen() {
  const Colors = useThemeColors();
  const { id: incidentId, reportId } = useLocalSearchParams<{
    id: string;
    reportId: string;
  }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { incident, reports, isLoading } = useIncidentDetails(incidentId);

  const report = useMemo(
    () => reports.find((r) => r.id === reportId),
    [reports, reportId],
  );

  useLayoutEffect(() => {
    const title = report ? `Report #${report.reportNumber}` : "Report";
    navigation.setOptions({
      title,
      headerRight: () => (
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/(protected)/incidents/[id]/edit-report",
              params: { id: incidentId, reportId },
            })
          }
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.headerEditButton}
        >
          <Feather name="edit-2" size={18} color={Colors.blue.medium} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, report, router, incidentId, reportId, Colors]);

  if (isLoading || !incident) {
    return <Spinner />;
  }

  if (!report) {
    return (
      <View
        style={[styles.centered, { backgroundColor: Colors.ui.background }]}
      >
        <Text style={[styles.errorText, { color: Colors.ui.textMuted }]}>
          Report not found
        </Text>
      </View>
    );
  }

  const creatorName = report.createdBy
    ? getFullName(report.createdBy)
    : "Unknown";

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.scrollView, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.sectionHeader,
          styles.firstSectionHeader,
          { borderBottomColor: Colors.ui.border },
        ]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Incident Details
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Incident Details
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.incidentDetails || "\u2014"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Time of Incident
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.timeOfIncident
            ? formatDateAtTime(report.timeOfIncident)
            : "\u2014"}
        </Text>
      </View>

      <View
        style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Persons Involved
        </Text>
      </View>
      {!report.persons || report.persons.length === 0 ? (
        <Text style={[styles.emptyFieldText, { color: Colors.ui.textMuted }]}>
          None added
        </Text>
      ) : (
        report.persons.map((person, index) => (
          <View
            key={person.id}
            style={[styles.personCard, { backgroundColor: Colors.ui.card }]}
          >
            <View style={styles.personHeader}>
              <Text
                style={[styles.personIndex, { color: Colors.ui.textMuted }]}
              >
                #{index + 1}
              </Text>
              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: Colors.iconBg.blue },
                ]}
              >
                <Text
                  style={[styles.roleBadgeText, { color: Colors.blue.medium }]}
                >
                  {ROLE_LABELS[person.role]}
                </Text>
              </View>
            </View>
            <View style={styles.fieldContainer}>
              <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
                Name
              </Text>
              <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
                {person.name}
              </Text>
            </View>
            {person.phone && (
              <View style={styles.fieldContainer}>
                <Text
                  style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}
                >
                  Phone
                </Text>
                <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
                  {person.phone}
                </Text>
              </View>
            )}
            {person.email && (
              <View style={styles.fieldContainer}>
                <Text
                  style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}
                >
                  Email
                </Text>
                <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
                  {person.email}
                </Text>
              </View>
            )}
            {person.otherInformation && (
              <View style={styles.fieldContainer}>
                <Text
                  style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}
                >
                  Other Information
                </Text>
                <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
                  {person.otherInformation}
                </Text>
              </View>
            )}
          </View>
        ))
      )}

      <View
        style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Evidence & Response
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          CCTV Footage Bookmarked
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.cctvFootageBookmarked ? "Yes" : "No"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Parties Notified
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.partiesNotified || "\u2014"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Law Enforcement Needed
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.lawEnforcementNeeded ? "Yes" : "No"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Trespass Notice Issued
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.trespassNoticeIssued ? "Yes" : "No"}
        </Text>
      </View>

      <View
        style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Vehicle Information
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Vehicle Description
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.vehicleDescription || "\u2014"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Vehicle State / Province
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.vehicleState || "\u2014"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          License Plate Number
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.vehiclePlateNumber || "\u2014"}
        </Text>
      </View>

      <View
        style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Property Damage
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Items Damaged
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.propertyDamageItems || "\u2014"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Estimated Value
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.propertyDamageValue || "\u2014"}
        </Text>
      </View>

      <View
        style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Medical Response
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Transported to Hospital
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.transportedToHospital ? "Yes" : "No"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Signed RMA
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.signedRMA ? "Yes" : "No"}
        </Text>
      </View>

      <View
        style={[styles.sectionHeader, { borderBottomColor: Colors.ui.border }]}
      >
        <Text style={[styles.sectionHeaderText, { color: Colors.ui.text }]}>
          Reporting Officer
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Officer Name
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.officerName || "\u2014"}
        </Text>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={[styles.fieldLabel, { color: Colors.ui.textMuted }]}>
          Badge Number
        </Text>
        <Text style={[styles.fieldValue, { color: Colors.ui.text }]}>
          {report.officerBadgeNumber || "\u2014"}
        </Text>
      </View>

      <View style={[styles.metaSection, { borderTopColor: Colors.ui.border }]}>
        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: Colors.ui.textMuted }]}>
            Created by
          </Text>
          <View style={styles.metaItem}>
            <UserAvatar
              user={report.createdBy}
              size={24}
              textStyle={{ fontSize: 10 }}
            />
            <Text style={[styles.metaValue, { color: Colors.ui.text }]}>
              {creatorName}
            </Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: Colors.ui.textMuted }]}>
            Date
          </Text>
          <Text style={[styles.metaValue, { color: Colors.ui.text }]}>
            {formatDateAtTime(report.createdAt)}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 4,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 15,
  },
  headerEditButton: {
    padding: 4,
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  firstSectionHeader: {
    marginTop: 8,
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: "600",
  },
  fieldContainer: {
    paddingVertical: 10,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 15,
    lineHeight: 22,
  },
  emptyFieldText: {
    fontSize: 14,
    fontStyle: "italic",
    paddingVertical: 8,
  },
  personCard: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 2,
  },
  personHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  personIndex: {
    fontSize: 12,
    fontWeight: "600",
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  metaSection: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  metaValue: {
    fontSize: 14,
  },
});
