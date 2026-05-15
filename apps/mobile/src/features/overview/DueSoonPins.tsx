import { Feather } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import { Link, useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DepartmentIcon, UserAvatar } from "shared/components";
import { getDueDateStatus } from "shared/utils/dueDateUtils";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useUserProfile } from "src/stores";
import { useLevels, useTimezone } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

const MAX_VISIBLE_ITEMS = 5;

interface MaintenanceItemProps {
  pin: Pin;
}

const MaintenanceItem = ({ pin }: MaintenanceItemProps) => {
  const Colors = useThemeColors();
  const levels = useLevels();
  const timezone = useTimezone();
  const isRecurring = !!pin.recurrenceId;
  const dueStatus = getDueDateStatus(pin.dueDateTime, Colors, timezone);

  return (
    <Link href={`/pins/${pin.id}`} asChild>
      <TouchableOpacity
        style={styles.containerItem}
        onPress={() => mixpanel.track("Due Soon Item Clicked")}
      >
        <View style={styles.itemLeft}>
          {pin.assignee ? (
            <UserAvatar user={pin.assignee} department={pin.department} />
          ) : (
            <DepartmentIcon department={pin.department} />
          )}

          <View style={styles.itemContent}>
            <View style={styles.titleRow}>
              {isRecurring && (
                <Feather name="repeat" size={12} color={Colors.purple.medium} />
              )}
              <Text
                style={[styles.itemTitle, { color: Colors.ui.text }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {pin.title}
              </Text>
            </View>
            {pin.location?.name && (
              <Text
                style={[styles.location, { color: Colors.ui.textSecondary }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {formatLocationWithLevel(
                  pin.location.name,
                  pin.levelId,
                  levels,
                )}
              </Text>
            )}
            {dueStatus ? (
              <View
                style={[
                  styles.dueStatusChip,
                  { backgroundColor: dueStatus.color.background },
                ]}
              >
                <Text
                  style={[
                    styles.dueStatusText,
                    { color: dueStatus.color.text },
                  ]}
                  numberOfLines={1}
                >
                  {dueStatus.label}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
};

interface DueSoonPinsProps {
  pins: Pin[];
}

const DueSoonPins = ({ pins }: DueSoonPinsProps) => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const router = useRouter();
  const userProfile = useUserProfile();
  const showDepartmentDueSoonPins =
    userProfile?.role.scope !== "OWN" &&
    !!userProfile?.role.notifyDepartmentPins;
  const dueSoonPins = React.useMemo(() => {
    if (!pins) return [];
    const userId = userProfile?.id;

    return pins
      .filter((pin) => {
        const isDueSoonCandidate =
          !pin.completion &&
          pin.status !== "CANCELLED" &&
          pin.dueDateTime != null;
        if (!isDueSoonCandidate) return false;
        if (showDepartmentDueSoonPins) return true;
        if (!userId) return false;

        const isAssignedToUser = pin.assigneeId === userId;
        const isFollowedByUser = pin.followers?.some(
          (follower) => follower.id === userId,
        );

        return isAssignedToUser || isFollowedByUser;
      })
      .sort((a, b) => {
        if (!a.dueDateTime && !b.dueDateTime) return 0;
        if (!a.dueDateTime) return 1;
        if (!b.dueDateTime) return -1;
        return (
          new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime()
        );
      });
  }, [pins, showDepartmentDueSoonPins, userProfile?.id]);

  const visiblePins = dueSoonPins.slice(0, MAX_VISIBLE_ITEMS);
  const hasMore = dueSoonPins.length > MAX_VISIBLE_ITEMS;

  const handleShowMore = () => {
    mixpanel.track("Due Soon Show More Clicked", {
      totalCount: dueSoonPins.length,
    });
    router.push("/(protected)/(tabs)/(overview)/due-soon-list");
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: Colors.ui.text }]}>
          Overdue and Due Soon
        </Text>
        {dueSoonPins.length > 0 && (
          <View
            style={[
              styles.countBadge,
              { backgroundColor: Colors.orange.medium },
            ]}
          >
            <Text style={styles.countBadgeText}>{dueSoonPins.length}</Text>
          </View>
        )}
      </View>
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        {dueSoonPins.length === 0 ? (
          <Text style={[styles.noPinsText, { color: Colors.ui.textSecondary }]}>
            No pins due soon
          </Text>
        ) : (
          <FlatList
            data={visiblePins}
            renderItem={({ item }) => <MaintenanceItem pin={item} />}
            keyExtractor={(item, index) => item.id || index.toString()}
            ItemSeparatorComponent={() => (
              <View
                style={[
                  styles.separator,
                  {
                    backgroundColor: isDark
                      ? Colors.ui.border
                      : Colors.gray.dividerLight,
                  },
                ]}
              />
            )}
            scrollEnabled={false}
          />
        )}
      </View>
      {hasMore && (
        <TouchableOpacity
          style={[styles.seeAllButton, { backgroundColor: Colors.ui.card }]}
          onPress={handleShowMore}
        >
          <Text style={[styles.seeAllText, { color: Colors.ui.text }]}>
            See all
          </Text>
          <Feather name="chevron-right" size={18} color={Colors.ui.text} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  countBadge: {
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countBadgeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "white",
  },
  card: {
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  containerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    gap: 10,
  },
  itemLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "500",
    flexShrink: 1,
  },
  location: {
    fontSize: 12,
    marginTop: 2,
  },
  dueStatusChip: {
    alignSelf: "flex-start",
    borderRadius: 6,
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dueStatusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  noPinsText: {
    textAlign: "center",
    fontSize: 14,
    paddingVertical: 12,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "500",
  },
  separator: {
    height: 1,
  },
});

export default DueSoonPins;
