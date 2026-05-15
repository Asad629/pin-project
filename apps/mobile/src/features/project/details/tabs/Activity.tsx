import { Feather } from "@expo/vector-icons";
import type { ProjectLog } from "@pin/contracts/entities";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Colors from "shared/colors";
import { TimeStampBadge, UserAvatar } from "shared/components";
import { getFullName } from "shared/utils/name";
import { useProjectLogs } from "src/hooks/projects";

interface ActivityTabProps {
  projectId: string;
}

const getActionInfo = (log: ProjectLog) => {
  switch (log.action) {
    case "CREATED":
      return {
        action: "Project created",
        icon: "folder",
        color: Colors.purple.medium,
      };
    case "EDITED":
      return {
        action:
          log.updatedFieldName && (log.oldValue || log.newValue)
            ? `${log.updatedFieldName} changed${log.oldValue ? ` from ${log.oldValue}` : ""}${
                log.newValue ? ` to ${log.newValue}` : ""
              }`
            : "Project updated",
        icon: "edit",
        color: Colors.gray.medium,
      };
    case "ADDED_USER":
      return {
        action: `Added access for ${log.newValue}`,
        icon: "user-plus",
        color: Colors.purple.medium,
      };
    case "REMOVED_USER":
      return {
        action: `Removed access for ${log.oldValue ?? log.newValue}`,
        icon: "user-minus",
        color: Colors.orange.medium,
      };
    case "ADDED_PIN":
      return {
        action: `Added pin ${log.newValue}`,
        icon: "map-pin",
        color: Colors.yellow.medium,
      };
    case "REMOVED_PIN":
      return {
        action: `Removed pin ${log.newValue}`,
        icon: "tag",
        color: Colors.orange.medium,
      };
    case "ADDED_CATEGORY":
      return {
        action: `Added category ${log.newValue}`,
        icon: "tag",
        color: Colors.blue.medium,
      };
    case "UPDATED_CATEGORY":
      return {
        action:
          log.oldValue && log.newValue
            ? `Renamed category ${log.oldValue} to ${log.newValue}`
            : `Updated category ${log.newValue ?? ""}`.trim(),
        icon: "edit-3",
        color: Colors.blue.medium,
      };
    case "REMOVED_CATEGORY":
      return {
        action: `Removed category ${log.oldValue ?? log.newValue}`,
        icon: "tag",
        color: Colors.orange.medium,
      };
    case "COMPLETE":
      return {
        action: "Project completed",
        icon: "tag",
        color: Colors.green.medium,
      };
    case "REOPEN":
      return {
        action: "Project reopened",
        icon: "tag",
        color: Colors.yellow.medium,
      };
    default:
      return {
        action: "Unknown action",
        icon: "alert-circle",
        color: Colors.purple.medium,
      };
  }
};

const ActivityTab = ({ projectId }: ActivityTabProps) => {
  const [refreshing, setRefreshing] = useState(false);
  const {
    projectLogs,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useProjectLogs(projectId);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderLogItem = ({
    item,
    index,
  }: {
    item: ProjectLog;
    index: number;
  }) => {
    const actionInfo = getActionInfo(item);
    const performerName = item.isSystemAction
      ? "System"
      : item.performedBy
        ? getFullName(item.performedBy)
        : "Unknown";

    return (
      <View style={styles.logItem} key={index}>
        <View style={styles.timeline}>
          <View style={styles.iconContainer}>
            <Feather
              name={(actionInfo.icon as any) || "circle"}
              size={16}
              color={actionInfo.color}
            />
          </View>
          {index < projectLogs.length - 1 && <View style={styles.line} />}
        </View>

        <View style={styles.logCard}>
          <View style={styles.actionHeaderRow}>
            <View style={styles.actionContainer}>
              <Text style={[styles.action, { color: actionInfo.color }]}>
                {actionInfo.action}
              </Text>
            </View>
          </View>
          <View style={styles.performedByContainer}>
            {item.isSystemAction ? (
              <View style={styles.systemIconContainer}>
                <Feather name="cpu" size={24} color={Colors.gray.medium} />
              </View>
            ) : (
              <UserAvatar
                user={item.performedBy}
                size={24}
                textStyle={{ fontSize: 10 }}
              />
            )}
            <View style={styles.performerInfo}>
              <Text style={styles.performedBy}>{performerName}</Text>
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

  return (
    <FlatList<ProjectLog>
      contentInsetAdjustmentBehavior="automatic"
      style={styles.container}
      contentContainerStyle={[
        styles.listContent,
        projectLogs.length === 0 && styles.emptyListContainer,
      ]}
      data={projectLogs}
      keyExtractor={(item) => item.id}
      renderItem={renderLogItem}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          progressViewOffset={15}
        />
      }
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" color={Colors.gray.medium} />
          </View>
        ) : null
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray.lightest,
  },
  listContent: {
    padding: 16,
    gap: 2,
    paddingBottom: 80,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.gray.dark,
    marginBottom: 8,
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
  logItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timeline: {
    alignItems: "center",
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.gray.light,
    marginTop: 4,
  },
  logCard: {
    flex: 1,
    backgroundColor: Colors.white,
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
    color: Colors.black,
    paddingRight: 20,
  },
  performedByContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.gray.divider,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
  performedBy: {
    fontSize: 12,
    color: Colors.gray.medium,
    fontWeight: "500",
  },
});

export default ActivityTab;
