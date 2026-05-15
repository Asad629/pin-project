import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import type { IncidentLog, IncidentLogAction } from "@pin/contracts/entities";
import type { ColorPalette } from "shared/colors";
import { Spinner, TimeStampBadge } from "shared/components";
import UserAvatar from "shared/components/people/UserAvatar";
import { getFullName } from "shared/utils/name";
import { getIncidentStatusConfig } from "src/features/incidents/constants/incidentStatusConfig";
import { useIncidentLogs } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";

const getActionInfo = (action: IncidentLogAction, colors: ColorPalette) => {
  switch (action) {
    case "CREATED":
      return {
        label: "Incident Created",
        icon: "plus-circle",
        color: colors.red.medium,
      };
    case "STATUS_CHANGED":
      return {
        label: "Status Changed",
        icon: "refresh-cw",
        color: colors.blue.medium,
      };
    case "EDITED":
      return { label: "Edited", icon: "edit-3", color: colors.gray.dark };
    case "REPORT_UPDATED":
      return {
        label: "Report Updated",
        icon: "file-text",
        color: colors.blue.medium,
      };
    case "REPORT_CREATED":
      return {
        label: "Report Created",
        icon: "file-plus",
        color: colors.blue.medium,
      };
    case "REPORT_DELETED":
      return {
        label: "Report Deleted",
        icon: "file-minus",
        color: colors.gray.medium,
      };
    case "FOLLOWERS_ADDED":
      return {
        label: "Added followers",
        icon: "user-plus",
        color: colors.blue.medium,
      };
    case "FOLLOWERS_REMOVED":
      return {
        label: "Removed followers",
        icon: "user-minus",
        color: colors.gray.medium,
      };
    case "LOCATION_UPDATED":
      return {
        label: "Location Updated",
        icon: "map-pin",
        color: colors.blue.medium,
      };
    case "EQUIPMENT_LINKED":
      return {
        label: "Equipment Linked",
        icon: "tool",
        color: colors.blue.medium,
      };
    case "EQUIPMENT_REMOVED":
      return {
        label: "Equipment Removed",
        icon: "tool",
        color: colors.gray.medium,
      };
    case "CONVERTED_FROM_PIN":
      return {
        label: "Converted from Pin",
        icon: "shield",
        color: colors.red.medium,
      };
    case "CLOSED":
      return {
        label: "Incident Closed",
        icon: "check-circle",
        color: colors.green.medium,
      };
    default:
      return {
        label: (action as string)
          .replace(/_/g, " ")
          .replace(/\b\w/g, (char: string) => char.toUpperCase()),
        icon: "circle",
        color: colors.gray.medium,
      };
  }
};

const renderDetails = (
  log: IncidentLog,
  colors: ColorPalette,
  dynamicStyles: ReturnType<typeof createStyles>,
) => {
  const { action } = log;

  if (action === "STATUS_CHANGED" && log.oldStatus && log.newStatus) {
    const oldConfig = getIncidentStatusConfig(colors)[log.oldStatus];
    const newConfig = getIncidentStatusConfig(colors)[log.newStatus];

    return (
      <View style={dynamicStyles.detailRow}>
        <View
          style={[
            dynamicStyles.statusBadge,
            { backgroundColor: oldConfig.color },
          ]}
        >
          <Feather
            name={oldConfig.icon as any}
            size={12}
            color={oldConfig.textColor}
          />
          <Text
            style={[dynamicStyles.statusText, { color: oldConfig.textColor }]}
          >
            {oldConfig.label}
          </Text>
        </View>
        <Feather name="arrow-right" size={12} color={colors.gray.medium} />
        <View
          style={[
            dynamicStyles.statusBadge,
            { backgroundColor: newConfig.color },
          ]}
        >
          <Feather
            name={newConfig.icon as any}
            size={12}
            color={newConfig.textColor}
          />
          <Text
            style={[dynamicStyles.statusText, { color: newConfig.textColor }]}
          >
            {newConfig.label}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "EDITED") {
    return (
      <View>
        {log.oldTitle !== undefined && log.newTitle !== undefined && (
          <View>
            <View style={dynamicStyles.detailRow}>
              <Feather name="type" size={12} color={colors.gray.medium} />
              <Text style={dynamicStyles.keyValue}>Title</Text>
            </View>
            <View style={[dynamicStyles.detailRow, { marginTop: 4 }]}>
              <Text style={dynamicStyles.textChangeOld} numberOfLines={1}>
                {log.oldTitle}
              </Text>
              <Feather
                name="arrow-right"
                size={12}
                color={colors.gray.medium}
              />
              <Text style={dynamicStyles.textChangeNew} numberOfLines={1}>
                {log.newTitle}
              </Text>
            </View>
          </View>
        )}
        {log.oldDescription !== undefined &&
          log.newDescription !== undefined && (
            <View style={{ marginTop: log.oldTitle !== undefined ? 12 : 0 }}>
              <View style={dynamicStyles.detailRow}>
                <Feather
                  name="align-left"
                  size={12}
                  color={colors.gray.medium}
                />
                <Text style={dynamicStyles.keyValue}>Description</Text>
              </View>
              <View style={[dynamicStyles.detailRow, { marginTop: 4 }]}>
                <Text style={dynamicStyles.textChangeOld} numberOfLines={2}>
                  {log.oldDescription || "(empty)"}
                </Text>
                <Feather
                  name="arrow-right"
                  size={12}
                  color={colors.gray.medium}
                />
                <Text style={dynamicStyles.textChangeNew} numberOfLines={2}>
                  {log.newDescription || "(empty)"}
                </Text>
              </View>
            </View>
          )}
      </View>
    );
  }

  if (action === "LOCATION_UPDATED") {
    const oldLocationName = log.oldLocation?.name || "Not Set";
    const newLocationName = log.newLocation?.name || "Not Set";

    return (
      <View style={dynamicStyles.detailRow}>
        <View style={dynamicStyles.locationBadge}>
          <Feather name="map-pin" size={12} color={colors.gray.medium} />
          <Text style={dynamicStyles.locationText}>{oldLocationName}</Text>
        </View>
        <Feather name="arrow-right" size={12} color={colors.gray.medium} />
        <View
          style={[
            dynamicStyles.locationBadge,
            {
              backgroundColor: colors.blue.lightest,
              borderColor: colors.blue.medium + "20",
            },
          ]}
        >
          <Feather name="map-pin" size={12} color={colors.blue.medium} />
          <Text
            style={[dynamicStyles.locationText, { color: colors.blue.medium }]}
          >
            {newLocationName}
          </Text>
        </View>
      </View>
    );
  }

  if (
    (action === "EQUIPMENT_LINKED" || action === "EQUIPMENT_REMOVED") &&
    log.metadata?.equipmentName
  ) {
    return (
      <View style={dynamicStyles.detailRow}>
        <Feather name="tool" size={12} color={colors.gray.medium} />
        <Text style={dynamicStyles.keyValue}>{log.metadata.equipmentName}</Text>
      </View>
    );
  }

  if (
    (action === "FOLLOWERS_ADDED" || action === "FOLLOWERS_REMOVED") &&
    log.followers &&
    log.followers.length > 0
  ) {
    const isRemoved = action === "FOLLOWERS_REMOVED";
    return (
      <View style={dynamicStyles.detailRow}>
        {log.followers.map((f) => (
          <View
            key={f.user.id}
            style={[
              dynamicStyles.followerBadge,
              isRemoved && {
                backgroundColor: colors.gray.medium + "20",
                borderColor: colors.gray.medium + "20",
              },
            ]}
          >
            <UserAvatar user={f.user} size={20} textStyle={{ fontSize: 10 }} />
            <Text
              style={[
                dynamicStyles.followerName,
                isRemoved && { color: colors.gray.medium },
              ]}
            >
              {getFullName(f.user)}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return null;
};

interface LogsTabProps {
  incidentId: string;
}

const LogsTab = ({ incidentId }: LogsTabProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const { incidentLogs, isLoading, refetch } = useIncidentLogs(incidentId);

  const sortedLogs = [...(incidentLogs || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const renderLogItem = ({
    item,
    index,
  }: {
    item: IncidentLog;
    index: number;
  }) => {
    const actionInfo = getActionInfo(item.action, colors);
    const performerName = item.isSystemAction
      ? "System"
      : item.performedBy
        ? getFullName(item.performedBy)
        : "Unknown";

    return (
      <View style={styles.logItem}>
        <View style={styles.timeline}>
          <View style={styles.iconContainer}>
            <Feather
              name={(actionInfo.icon as any) || "circle"}
              size={16}
              color={actionInfo.color}
            />
          </View>
          {index < sortedLogs.length - 1 && <View style={dynamicStyles.line} />}
        </View>

        <View style={styles.logCard}>
          <View style={styles.actionHeaderRow}>
            <View style={styles.actionContainer}>
              <Text style={[styles.action, { color: actionInfo.color }]}>
                {actionInfo.label}
              </Text>
            </View>
          </View>
          <View style={styles.details}>
            {renderDetails(item, colors, dynamicStyles)}
          </View>
          <View style={dynamicStyles.performedByContainer}>
            {item.isSystemAction ? (
              <View style={styles.systemIconContainer}>
                <Feather name="cpu" size={24} color={colors.gray.medium} />
              </View>
            ) : (
              <UserAvatar
                user={item.performedBy}
                size={24}
                textStyle={{ fontSize: 10 }}
              />
            )}
            <View style={styles.performerInfo}>
              <Text style={dynamicStyles.performedBy}>{performerName}</Text>
              <TimeStampBadge
                date={item.createdAt}
                noContainer={true}
                subtitle={true}
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <View style={dynamicStyles.screenContainer}>
      {sortedLogs.length === 0 ? (
        <Text style={dynamicStyles.emptyText}>No logs available</Text>
      ) : (
        <FlatList
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          data={sortedLogs}
          renderItem={renderLogItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={dynamicStyles.emptyText}>No logs available</Text>
          }
          contentContainerStyle={dynamicStyles.listContainer}
          contentInsetAdjustmentBehavior="automatic"
          style={{ backgroundColor: colors.gray.background }}
        />
      )}
    </View>
  );
};

export default LogsTab;

const styles = StyleSheet.create({
  logItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timeline: {
    alignItems: "center",
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 20,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  logCard: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    marginLeft: 12,
  },
  actionHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
    gap: 8,
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  action: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
    color: "black",
  },
  details: {
    marginTop: 0,
  },
  systemIconContainer: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  performerInfo: {
    flex: 1,
    gap: 2,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    screenContainer: {
      flex: 1,
      backgroundColor: colors.gray.background,
    },
    listContainer: {
      padding: 16,
      backgroundColor: colors.gray.background,
      paddingBottom: 40,
    },
    emptyText: {
      textAlign: "center",
      color: colors.gray.medium,
      fontSize: 16,
      marginTop: 20,
    },
    line: {
      width: 2,
      flex: 1,
      backgroundColor: colors.gray.light,
      marginTop: 4,
    },
    detailRow: {
      marginTop: 8,
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 4,
    },
    keyValue: {
      fontSize: 14,
      color: colors.gray.dark,
    },
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: "transparent",
    },
    statusText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    textChangeOld: {
      fontSize: 12,
      color: colors.gray.medium,
      fontWeight: "500",
      flexShrink: 1,
    },
    textChangeNew: {
      fontSize: 12,
      color: colors.gray.dark,
      fontWeight: "600",
      flexShrink: 1,
    },
    locationBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.gray.lightest,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.gray.divider,
    },
    locationText: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.gray.dark,
    },
    followerBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.gray.lightest,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.gray.divider,
    },
    followerName: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.gray.dark,
    },
    performedByContainer: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.gray.divider,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    performedBy: {
      fontSize: 12,
      color: colors.gray.medium,
      fontWeight: "500",
    },
  });
