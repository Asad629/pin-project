import { Feather } from "@expo/vector-icons";
import type { InventoryLog } from "@pin/contracts/entities";
import _ from "lodash";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { TimeStampBadge, UserAvatar } from "shared/components";
import { getFullName } from "shared/utils/name";
import useInventoryLogs from "src/hooks/inventory/useInventoryLogs";
import { useThemeColors } from "src/hooks/useThemeColors";

interface LogsProps {
  inventoryId: string;
}

const getActionInfo = (log: InventoryLog, colors: ColorPalette) => {
  if (log.action === "CREATED") {
    return {
      action: "Inventory created",
      icon: "plus-circle",
      color: colors.blue.medium,
    };
  }

  const actionName = _.startCase(log.updatedFieldName);

  const action = {
    action: `${actionName} changed from ${log.oldValue} to ${log.newValue}`,
    icon: "edit",
    color: colors.blue.medium,
  };

  if (
    ["minThreshold", "maxQuantityOnHand", "quantityOnHand"].includes(
      log.updatedFieldName,
    )
  ) {
    const newValue = isNaN(Number(log.newValue)) ? 0 : Number(log.newValue);
    const oldValue = isNaN(Number(log.oldValue)) ? 0 : Number(log.oldValue);
    if (newValue > oldValue) {
      action.icon = "plus-square";
      action.color = colors.green.medium;
    } else {
      action.icon = "minus-square";
      action.color = colors.red.medium;
    }
    action.action = `${actionName} changed from ${oldValue} to ${newValue}`;
  }

  return action;
};

export default function Logs({ inventoryId }: LogsProps) {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [refreshing, setRefreshing] = useState(false);

  const { logs, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInventoryLogs(inventoryId);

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
    item: InventoryLog;
    index: number;
  }) => {
    const actionInfo = getActionInfo(item, colors);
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
          {index < logs.length - 1 && <View style={dynamicStyles.line} />}
        </View>

        <View style={styles.logCard}>
          <View style={styles.actionHeaderRow}>
            <View style={styles.actionContainer}>
              <Text style={[styles.action, { color: actionInfo.color }]}>
                {actionInfo.action}
              </Text>
            </View>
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

  return (
    <FlatList<InventoryLog>
      style={dynamicStyles.container}
      contentContainerStyle={[
        styles.listContent,
        logs.length === 0 && styles.emptyListContainer,
      ]}
      data={logs}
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
            <ActivityIndicator size="small" color={colors.gray.medium} />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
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
    paddingRight: 20,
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
    container: {
      flex: 1,
      backgroundColor: colors.gray.background,
    },
    title: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.gray.dark,
      marginBottom: 8,
    },
    line: {
      width: 2,
      flex: 1,
      backgroundColor: colors.gray.light,
      marginTop: 4,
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
