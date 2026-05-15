import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Divider from "shared/components/ui/Divider";

import type { Media } from "@pin/contracts/entities";
import { Link } from "expo-router";
import {
  Badge,
  CollapsibleSection,
  FollowersSection,
  Spinner,
  UserAvatar,
} from "shared/components";
import { PinAttachments } from "shared/components/Images";
import SingleLocationMapView from "shared/components/map/SingleLocationMapView";
import { FloatingActionButton } from "shared/components/ui";
import { formatDateAtTime } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { toast } from "sonner-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import { INCIDENT_CONFIG } from "src/features/create-incident/config/incidentConfig";
import { EquipmentCard } from "src/features/equipment/components";
import IncidentAssignmentRow from "src/features/incident-details/components/IncidentAssignmentRow";
import {
  getIncidentStatusConfig,
  STATUS_ORDER,
} from "src/features/incidents/constants/incidentStatusConfig";
import PinCard from "src/features/pins/list/PinCard";
import { useIncidentDetails } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import LocationSection from "src/shared/components/LocationSection";
import { useUserProfile } from "src/stores";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import StatusTimeline from "../components/StatusTimeline";

interface InfoTabProps {
  incidentId: string;
}

const InfoTab = ({ incidentId }: InfoTabProps) => {
  const Colors = useThemeColors();
  const INCIDENT_STATUS_CONFIG = getIncidentStatusConfig(Colors);
  const router = useRouter();
  const userProfile = useUserProfile();
  const levels = useLevels();
  const [refreshing, setRefreshing] = useState(false);

  const {
    incident,
    isLoading,
    refetch,
    changeStatus,
    isChangingStatus,
    updateMedia,
  } = useIncidentDetails(incidentId, {}, userProfile?.id);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusAdvance = useCallback(async () => {
    if (!incident) return;
    const currentIndex = STATUS_ORDER.indexOf(incident.status);
    if (currentIndex >= STATUS_ORDER.length - 1) return;
    const nextStatus = STATUS_ORDER[currentIndex + 1];
    try {
      await changeStatus({
        incidentId: incident.id,
        data: { status: nextStatus },
      });
      toast.success(
        `Status updated to ${INCIDENT_STATUS_CONFIG[nextStatus].label}`,
      );
    } catch {
      toast.error("Failed to update status");
    }
  }, [incident, changeStatus]);

  const handleMediaUploadComplete = useCallback(
    (newMedia: Media[]) => {
      const newMediaIds = newMedia.map((m) => m.id);
      updateMedia({ operation: "add", mediaIds: newMediaIds });
    },
    [updateMedia],
  );

  const handleRemoveMedia = useCallback(
    (removedMedia: Media) => {
      if (removedMedia?.id) {
        updateMedia({ operation: "remove", mediaIds: [removedMedia.id] });
      }
    },
    [updateMedia],
  );

  if (isLoading || !incident) {
    return <Spinner />;
  }

  const typeConfig = INCIDENT_CONFIG[incident.incidentType];
  const currentStatusIndex = STATUS_ORDER.indexOf(incident.status);
  const canAdvance =
    currentStatusIndex >= 0 && currentStatusIndex < STATUS_ORDER.length - 1;
  const nextStatus = canAdvance ? STATUS_ORDER[currentStatusIndex + 1] : null;

  return (
    <View
      style={[
        styles.screenContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={15}
          />
        }
        style={[styles.scrollView, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={[
          styles.container,
          { backgroundColor: Colors.ui.background },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.headerSection, { backgroundColor: Colors.ui.card }]}
        >
          <View style={styles.caseIdRow}>
            <MaterialCommunityIcons
              name="shield-half-full"
              size={20}
              color={Colors.red.medium}
            />
            <Text style={[styles.caseId, { color: Colors.ui.textMuted }]}>
              {incident.caseId}
            </Text>
          </View>
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            {incident.title}
          </Text>
          {incident.description && (
            <Text
              style={[styles.description, { color: Colors.ui.textSecondary }]}
            >
              {incident.description}
            </Text>
          )}
        </View>

        <LocationSection
          locationName={formatLocationWithLevel(
            incident.location?.name || "",
            incident.levelId,
            levels,
          )}
          hasCoordinates={!!incident.coordinates && !!incident.levelId}
          hasLinkedLocation={!!incident.location?.id}
          onViewMap={() => {
            if (incident.coordinates) {
              router.push(`/incidents/${incidentId}/see-location`);
            }
          }}
          onViewLocationDetail={() => {
            if (incident.location?.id) {
              router.push(`/locations/${incident.location.id}`);
            }
          }}
          mapPreview={
            incident.coordinates && incident.levelId ? (
              <SingleLocationMapView
                floorId={incident.levelId}
                coordinates={{
                  x: Number(incident.coordinates.split(",")[0]),
                  y: Number(incident.coordinates.split(",")[1]),
                }}
                marker={{ type: "incident" }}
                locationName={incident.location?.name || ""}
              />
            ) : undefined
          }
        />

        <StatusTimeline
          currentStatus={incident.status}
          timestamps={{
            createdAt: incident.createdAt,
            dispatched: incident.dispatched,
            onScene: incident.onScene,
            cleared: incident.cleared,
          }}
          onChangeStatus={changeStatus}
          incidentId={incidentId}
          isChangingStatus={isChangingStatus}
        />

        <IncidentAssignmentRow incident={incident} />

        <CollapsibleSection title="Details">
          <Pressable
            style={styles.infoRowWithChevron}
            onPress={async () => {
              await Clipboard.setStringAsync(incident.caseId);
              toast.success("Case ID copied");
            }}
          >
            <View style={styles.infoRowContent}>
              <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
                Case ID
              </Text>
              <Text style={[styles.infoText, { color: Colors.ui.text }]}>
                {incident.caseId}
              </Text>
            </View>
            <Feather name="copy" size={16} color={Colors.ui.textMuted} />
          </Pressable>

          <Divider />

          <View style={styles.infoRowColumn}>
            <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
              Type
            </Text>
            <View style={styles.infoContent}>
              <Badge
                text={typeConfig.label}
                backgroundColor={Colors.iconBg.red}
                textColor={Colors.red.medium}
                showBorder
                borderColor={Colors.red.medium}
                borderWidth={1}
                icon={
                  <Feather
                    name={typeConfig.icon}
                    size={12}
                    color={Colors.red.medium}
                  />
                }
              />
            </View>
          </View>

          {incident.incidentSubcategory && (
            <>
              <Divider />
              <View style={styles.infoRowColumn}>
                <Text
                  style={[styles.infoLabel, { color: Colors.ui.textMuted }]}
                >
                  Subcategory
                </Text>
                <View style={styles.infoContent}>
                  <Badge
                    text={incident.incidentSubcategory}
                    backgroundColor={Colors.iconBg.gray}
                    textColor={Colors.ui.textSecondary}
                    showBorder
                    borderColor={Colors.ui.border}
                    borderWidth={1}
                  />
                </View>
              </View>
            </>
          )}

          <Divider />

          <Link
            href={{
              pathname: "/(protected)/user-info",
              params: { userId: incident.reportedBy?.id },
            }}
            asChild
            disabled={incident.source !== "USER"}
          >
            <Pressable style={styles.infoRowWithChevron}>
              <View style={styles.infoRowContent}>
                <Text
                  style={[styles.infoLabel, { color: Colors.ui.textMuted }]}
                >
                  Reporter
                </Text>
                <View style={styles.infoContent}>
                  {incident.source === "USER" && (
                    <UserAvatar user={incident.reportedBy} />
                  )}
                  <Text style={[styles.infoText, { color: Colors.ui.text }]}>
                    {incident.reportedBy
                      ? getFullName(incident.reportedBy)
                      : (incident.source ?? "Unknown")}
                  </Text>
                </View>
              </View>
              {incident.source === "USER" && (
                <Feather
                  name="chevron-right"
                  size={18}
                  color={Colors.ui.textMuted}
                />
              )}
            </Pressable>
          </Link>

          <Divider />

          <View style={styles.infoRowColumn}>
            <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
              Created
            </Text>
            <View style={styles.infoContent}>
              <Text
                style={[styles.dateText, { color: Colors.ui.textSecondary }]}
              >
                {formatDateAtTime(incident.createdAt)}
              </Text>
            </View>
          </View>
        </CollapsibleSection>

        {incident.convertedFromPin && (
          <View
            style={[
              styles.convertedPinSection,
              { backgroundColor: Colors.ui.card },
            ]}
          >
            <Text style={[styles.convertedPinTitle, { color: Colors.ui.text }]}>
              Converted from Pin
            </Text>
            <PinCard
              isUser={!!incident.convertedFromPin.assignee}
              department={incident.convertedFromPin.department}
              assignee={incident.convertedFromPin.assignee}
              title={incident.convertedFromPin.title}
              createdAt={incident.convertedFromPin.createdAt}
              urgent={incident.convertedFromPin.urgent}
              onPress={() =>
                router.push(`/pins/${incident.convertedFromPin!.id}`)
              }
              dueDateTime={incident.convertedFromPin.dueDateTime}
              resolved={!!incident.convertedFromPin.completion}
              completedAt={incident.convertedFromPin.completion?.completedAt}
              isPrivate={incident.convertedFromPin.isPrivate}
              locationName={formatLocationWithLevel(
                incident.convertedFromPin.location?.name,
                incident.convertedFromPin.levelId,
                levels,
              )}
              status={STATUS_OPTIONS_MAP[incident.convertedFromPin.status]}
            />
          </View>
        )}

        {incident.equipment && (
          <EquipmentCard
            equipment={incident.equipment}
            onPress={() => {
              router.push(`/(protected)/equipment/${incident.equipment!.id}`);
            }}
            sectionTitle="Equipment"
          />
        )}

        <PinAttachments
          media={incident.media || []}
          onUploadComplete={handleMediaUploadComplete}
          onRemove={handleRemoveMedia}
          showDocumentOption
        />

        <FollowersSection
          followerData={incident.followers || []}
          editHref={`/incidents/${incidentId}/followers`}
        />
      </ScrollView>

      {canAdvance && nextStatus && (
        <FloatingActionButton
          onPress={handleStatusAdvance}
          icon={
            <Feather
              name={INCIDENT_STATUS_CONFIG[nextStatus].icon as any}
              size={18}
              color="white"
            />
          }
          label={INCIDENT_STATUS_CONFIG[nextStatus].label}
          disabled={isChangingStatus}
          isLoading={isChangingStatus}
          backgroundColor={INCIDENT_STATUS_CONFIG[nextStatus].textColor}
        />
      )}

      {incident.status === "CLEARED" &&
        userProfile?.role.permissions.includes("incidents.write") && (
          <FloatingActionButton
            onPress={() =>
              router.push(`/incidents/${incidentId}/close-incident`)
            }
            icon={<Feather name="lock" size={18} color="white" />}
            label="Close Incident"
            backgroundColor={Colors.ui.textSecondary}
          />
        )}
    </View>
  );
};

export default InfoTab;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 100,
    flexGrow: 1,
    gap: 20,
  },
  headerSection: {
    borderRadius: 12,
    padding: 16,
  },
  caseIdRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  caseId: {
    fontSize: 14,
    fontWeight: "600",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  infoRowColumn: {
    paddingVertical: 16,
  },
  infoRowWithChevron: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  infoRowContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "400",
    marginBottom: 8,
  },
  infoContent: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    fontWeight: "500",
  },
  dateText: {
    fontSize: 12,
  },
  convertedPinSection: {
    borderRadius: 10,
    paddingTop: 16,
    paddingHorizontal: 4,
    gap: 10,
  },
  convertedPinTitle: {
    fontSize: 14,
    fontWeight: "500",
    paddingHorizontal: 12,
  },
});
