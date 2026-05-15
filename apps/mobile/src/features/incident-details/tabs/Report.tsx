import { Feather } from "@expo/vector-icons";
import type { IncidentReport } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { Spinner } from "shared/components";
import PrimaryButton from "shared/components/buttons/PrimaryButton";
import UserAvatar from "shared/components/people/UserAvatar";
import { FloatingActionButton } from "shared/components/ui";
import { formatDateAtTime } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { useIncidentDetails } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ReportTabProps {
  incidentId: string;
}

const STRUCTURED_FIELDS = [
  "incidentDetails",
  "timeOfIncident",
  "cctvFootageBookmarked",
  "partiesNotified",
  "lawEnforcementNeeded",
  "trespassNoticeIssued",
  "vehicleDescription",
  "vehicleState",
  "vehiclePlateNumber",
  "propertyDamageItems",
  "propertyDamageValue",
  "transportedToHospital",
  "signedRMA",
  "officerName",
  "officerBadgeNumber",
] as const;

function getReportSummary(report: IncidentReport): {
  narrative: string | null;
  filledCount: number;
  totalCount: number;
} {
  const totalCount = STRUCTURED_FIELDS.length;
  let filledCount = 0;

  for (const key of STRUCTURED_FIELDS) {
    const val = report[key];
    if (val !== null && val !== undefined && val !== "" && val !== false) {
      filledCount++;
    }
  }

  if (report.persons?.length > 0) filledCount++;

  return {
    narrative: report.incidentDetails?.trim() || null,
    filledCount,
    totalCount: totalCount + 1,
  };
}

function ReportCard({
  report,
  onPress,
  Colors,
}: {
  report: IncidentReport;
  onPress: () => void;
  Colors: ColorPalette;
}) {
  const { narrative, filledCount, totalCount } = getReportSummary(report);
  const creatorName = report.createdBy
    ? getFullName(report.createdBy)
    : "Unknown";

  return (
    <TouchableOpacity
      style={[styles.reportCard, { backgroundColor: Colors.ui.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: Colors.ui.text }]}>
          Report #{report.reportNumber}
        </Text>
        <Feather name="chevron-right" size={16} color={Colors.ui.textMuted} />
      </View>
      <Text style={[styles.cardDate, { color: Colors.ui.textMuted }]}>
        {formatDateAtTime(report.createdAt)}
      </Text>
      <View style={styles.cardCreator}>
        <UserAvatar
          user={report.createdBy}
          size={20}
          textStyle={{ fontSize: 9 }}
        />
        <Text style={[styles.cardCreatorText, { color: Colors.ui.textMuted }]}>
          {creatorName}
        </Text>
      </View>
      {narrative && (
        <Text
          style={[styles.narrativePreview, { color: Colors.ui.textSecondary }]}
          numberOfLines={2}
        >
          {narrative}
        </Text>
      )}
      <Text style={[styles.fieldCount, { color: Colors.ui.textMuted }]}>
        {filledCount} of {totalCount} fields filled
      </Text>
    </TouchableOpacity>
  );
}

const ReportTab = ({ incidentId }: ReportTabProps) => {
  const router = useRouter();
  const Colors = useThemeColors();
  const [refreshing, setRefreshing] = useState(false);

  const { incident, reports, isLoading, refetch } =
    useIncidentDetails(incidentId);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleViewReport = useCallback(
    (reportId: string) => {
      router.push({
        pathname: "/(protected)/incidents/[id]/view-report",
        params: { id: incidentId, reportId },
      });
    },
    [router, incidentId],
  );

  const handleAddReport = useCallback(() => {
    router.push({
      pathname: "/(protected)/incidents/[id]/edit-report",
      params: { id: incidentId, mode: "create" },
    });
  }, [router, incidentId]);

  if (isLoading || !incident) {
    return <Spinner />;
  }

  if (reports.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyContent}>
          <View
            style={[
              styles.emptyIconContainer,
              { backgroundColor: Colors.ui.separator },
            ]}
          >
            <Feather name="edit-3" size={32} color={Colors.ui.textMuted} />
          </View>
          <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
            No Reports Yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: Colors.ui.textMuted }]}>
            No reports have been created for this incident.
          </Text>
          <PrimaryButton
            buttonText="Add Report"
            onButtonPress={handleAddReport}
            style={{
              ...styles.emptyCta,
              backgroundColor: Colors.iconBg.red,
              borderColor: Colors.red.medium,
            }}
            textStyle={{ color: Colors.red.medium }}
          />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.screenContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            onPress={() => handleViewReport(item.id)}
            Colors={Colors}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
      <FloatingActionButton
        onPress={handleAddReport}
        icon={<Feather name="plus" size={18} color="white" />}
        label="Add Report"
        backgroundColor={Colors.blue.medium}
      />
    </View>
  );
};

export default ReportTab;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  reportCard: {
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardCreator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardCreatorText: {
    fontSize: 13,
  },
  cardDate: {
    fontSize: 12,
    marginBottom: 4,
  },
  narrativePreview: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  fieldCount: {
    fontSize: 12,
    marginTop: 2,
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyContent: {
    alignItems: "center",
    gap: 12,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyCta: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
});
