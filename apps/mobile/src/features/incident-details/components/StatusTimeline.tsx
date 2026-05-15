import { Feather } from "@expo/vector-icons";
import type { IncidentStatus } from "@pin/contracts/incidents";
import { useCallback } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import {
  getIncidentStatusConfig,
  STATUS_ORDER,
} from "src/features/incidents/constants/incidentStatusConfig";
import { useThemeColors } from "src/hooks/useThemeColors";

interface StatusTimelineProps {
  currentStatus: IncidentStatus;
  timestamps: {
    createdAt: string;
    dispatched?: string | null;

    onScene?: string | null;
    cleared?: string | null;
  };
  onChangeStatus: (data: {
    incidentId: string;
    data: { status: IncidentStatus };
  }) => Promise<unknown>;
  incidentId: string;
  isChangingStatus: boolean;
}

const TIMESTAMP_MAP: Record<string, keyof StatusTimelineProps["timestamps"]> = {
  OPEN: "createdAt",
  DISPATCHED: "dispatched",

  ON_SCENE: "onScene",
  CLEARED: "cleared",
  CLOSED: "cleared",
};

const StatusTimeline = ({
  currentStatus,
  timestamps,
  onChangeStatus,
  incidentId,
  isChangingStatus,
}: StatusTimelineProps) => {
  const Colors = useThemeColors();
  const INCIDENT_STATUS_CONFIG = getIncidentStatusConfig(Colors);
  const isClosed = currentStatus === "CLOSED";
  const timelineSteps: IncidentStatus[] = [...STATUS_ORDER, "CLOSED"];
  const effectiveIndex = isClosed
    ? timelineSteps.length - 1
    : STATUS_ORDER.indexOf(currentStatus);

  const handleStatusChange = useCallback(
    async (targetStatus: IncidentStatus) => {
      if (currentStatus === targetStatus || isChangingStatus) return;
      try {
        await onChangeStatus({
          incidentId,
          data: { status: targetStatus },
        });
        toast.success(
          `Status updated to ${INCIDENT_STATUS_CONFIG[targetStatus].label}`,
        );
      } catch {
        toast.error("Failed to update status");
      }
    },
    [currentStatus, isChangingStatus, onChangeStatus, incidentId],
  );

  const handleStatusRevert = useCallback(() => {
    if (effectiveIndex <= 0) return;
    const previousStatus = STATUS_ORDER[effectiveIndex - 1];
    Alert.alert(
      "Revert Status",
      `Go back to ${INCIDENT_STATUS_CONFIG[previousStatus].label}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Revert",
          style: "destructive",
          onPress: () => handleStatusChange(previousStatus),
        },
      ],
    );
  }, [effectiveIndex, handleStatusChange]);

  return (
    <View style={[styles.statusSection, { backgroundColor: Colors.ui.card }]}>
      <View style={styles.statusHeader}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
          Status Timeline
        </Text>
        {!isClosed && effectiveIndex > 0 && (
          <Pressable
            style={styles.revertButton}
            onPress={handleStatusRevert}
            disabled={isChangingStatus}
          >
            <Feather
              name="corner-up-left"
              size={14}
              color={Colors.ui.textSecondary}
            />
            <Text
              style={[
                styles.revertButtonText,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Revert
            </Text>
          </Pressable>
        )}
      </View>
      <View style={styles.statusTimeline}>
        {timelineSteps.map((status, index) => {
          const isActive = index <= effectiveIndex;
          const isCurrent = status === currentStatus;
          const config = INCIDENT_STATUS_CONFIG[status];
          const timestampKey = TIMESTAMP_MAP[status];
          const timestamp = timestampKey ? timestamps[timestampKey] : null;

          return (
            <View key={status} style={styles.statusStep}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: Colors.ui.separator },
                  isActive && { backgroundColor: config.textColor },
                ]}
              >
                {isActive && (
                  <Feather
                    name={config.icon as any}
                    size={12}
                    color="#FFFFFF"
                  />
                )}
              </View>
              {index < timelineSteps.length - 1 && (
                <View
                  style={[
                    styles.statusLine,
                    { backgroundColor: Colors.ui.separator },
                    isActive && { backgroundColor: config.textColor },
                  ]}
                />
              )}
              <View style={styles.statusLabelContainer}>
                <Text
                  style={[
                    styles.statusLabel,
                    { color: Colors.ui.textMuted },
                    isCurrent && { color: Colors.ui.text, fontWeight: "600" },
                  ]}
                >
                  {config.label}
                </Text>
                {timestamp && isActive && (
                  <Text
                    style={[
                      styles.statusTimestamp,
                      { color: Colors.ui.textMuted },
                    ]}
                  >
                    {new Date(timestamp).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    {new Date(timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default StatusTimeline;

const styles = StyleSheet.create({
  statusSection: {
    borderRadius: 12,
    padding: 16,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  revertButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  revertButtonText: {
    fontSize: 13,
    fontWeight: "500",
  },
  statusTimeline: {
    gap: 0,
  },
  statusStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 48,
  },
  statusDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  statusLine: {
    position: "absolute",
    left: 13,
    top: 28,
    width: 2,
    height: 20,
  },
  statusLabelContainer: {
    marginLeft: 12,
    flex: 1,
    paddingTop: 4,
  },
  statusLabel: {
    fontSize: 15,
  },
  statusTimestamp: {
    fontSize: 12,
    marginTop: 2,
  },
});
