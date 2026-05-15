import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import {
  Badge,
  Checkbox,
  DepartmentIcon,
  DueDateBadge,
  UserAvatar,
} from "shared/components";
import { shortTimeAgo } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";

import type { Department, User } from "@pin/contracts/entities";

const UserRow = memo(({ user }: { user?: User }) => {
  const Colors = useThemeColors();
  if (!user) return null;
  return (
    <View style={styles.infoRow}>
      <UserAvatar user={user} size={24} textStyle={{ fontSize: 9 }} />
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {getFullName(user)}
      </Text>
    </View>
  );
});

const DepartmentRow = memo(({ department }: { department?: Department }) => {
  const Colors = useThemeColors();
  if (!department) return null;
  return (
    <View style={styles.infoRow}>
      <DepartmentIcon
        department={department}
        containerSize={24}
        size={12}
        containerStyle={{ borderRadius: 12 }}
      />
      <Text
        style={[styles.deptInfoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {department.name}
      </Text>
    </View>
  );
});

const EquipmentRow = memo(({ equipmentName }: { equipmentName?: string }) => {
  const Colors = useThemeColors();
  if (!equipmentName) return null;
  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: Colors.iconBg.orange,
            borderColor: Colors.orange.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="tool" color={Colors.orange.medium} size={12} />
      </View>
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {equipmentName}
      </Text>
    </View>
  );
});

const ProjectRow = memo(({ projectName }: { projectName?: string }) => {
  const Colors = useThemeColors();
  if (!projectName) return null;
  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: Colors.iconBg.purple,
            borderColor: Colors.purple.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="folder" color={Colors.purple.medium} size={12} />
      </View>
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {projectName}
      </Text>
    </View>
  );
});

const AnimatedCheckbox = memo(({ isSelected }: { isSelected: boolean }) => {
  const Colors = useThemeColors();
  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(100)}
      style={styles.checkboxWrapper}
    >
      <Checkbox
        checked={isSelected}
        size={22}
        checkSize={14}
        uncheckedBorderColor={Colors.ui.border}
      />
    </Animated.View>
  );
});

interface PinCardProps {
  isUser: boolean;
  title: string;
  createdAt: string;
  urgent: boolean;
  department?: Department;
  assignee?: User;
  onPress: () => void;
  onLongPress?: () => void;
  dueDateTime?: string;
  resolved: boolean;
  completedAt?: string;
  isPrivate: boolean;
  locationName: string;
  equipmentName?: string;
  inventoryName?: string;
  status?: {
    label: string;
    color: string;
    textColor?: string;
    icon?: string;
  };
  isRecurring?: boolean;
  isPaused?: boolean;
  isCancelled?: boolean;
  recurringSeriesCount?: number;
  isMultiSelectMode?: boolean;
  isSelected?: boolean;
  onSelectToggle?: () => void;
  isSelectable?: boolean;
  convertedToIncident?: boolean;
  compact?: boolean;
  completedByName?: string;
  projectName?: string;
  trailingAction?: React.ReactNode;
}

const PinCard = memo(
  ({
    title,
    createdAt,
    urgent,
    department,
    assignee,
    onPress,
    onLongPress,
    dueDateTime,
    resolved,
    completedAt,
    isPrivate,
    locationName,
    equipmentName,

    status,
    isRecurring = false,
    isPaused = false,
    isCancelled = false,
    recurringSeriesCount,
    isMultiSelectMode = false,
    isSelected = false,
    onSelectToggle,
    isSelectable = true,
    convertedToIncident = false,
    compact = false,
    completedByName,
    projectName,
    trailingAction,
  }: PinCardProps) => {
    const Colors = useThemeColors();
    const formattedSeriesCount =
      typeof recurringSeriesCount === "number" && recurringSeriesCount > 0
        ? recurringSeriesCount >= 100
          ? "99+ instances"
          : `${recurringSeriesCount} ${recurringSeriesCount === 1 ? "instance" : "instances"}`
        : null;

    const isSeriesCard =
      typeof recurringSeriesCount === "number" &&
      recurringSeriesCount > 1 &&
      !!formattedSeriesCount;

    const canSelect = isSelectable;

    const handlePress = () => {
      if (isMultiSelectMode && canSelect && onSelectToggle) {
        onSelectToggle();
      } else {
        onPress();
      }
    };

    const handleLongPress = canSelect ? onLongPress : undefined;

    if (compact) {
      return (
        <Pressable
          onPress={handlePress}
          style={[styles.compactCard, { backgroundColor: Colors.ui.card }]}
        >
          {department && (
            <DepartmentIcon
              department={department}
              containerSize={36}
              size={18}
              containerStyle={{ borderRadius: 18 }}
            />
          )}
          <View style={styles.compactContent}>
            <Text
              style={[styles.compactTitle, { color: Colors.ui.text }]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {locationName ? (
              <Text
                style={[
                  styles.compactMetaText,
                  { color: Colors.ui.textSecondary },
                ]}
                numberOfLines={1}
              >
                {locationName}
              </Text>
            ) : null}
            {assignee ? (
              <View style={styles.compactAssignee}>
                <UserAvatar
                  user={assignee}
                  size={16}
                  textStyle={{ fontSize: 8 }}
                />
                <Text
                  style={[
                    styles.compactMetaText,
                    { color: Colors.ui.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {getFullName(assignee)}
                </Text>
              </View>
            ) : null}
            {completedByName ? (
              <View style={styles.compactCompletedBy}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={Colors.green.complete}
                />
                <Text
                  style={[
                    styles.compactCompletedByText,
                    { color: Colors.green.complete },
                  ]}
                  numberOfLines={1}
                >
                  {completedByName}
                </Text>
              </View>
            ) : null}
          </View>
          {(isRecurring || resolved) && (
            <View style={styles.compactIcons}>
              {isRecurring && (
                <Feather name="repeat" size={16} color={Colors.purple.medium} />
              )}
              {resolved && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={Colors.green.complete}
                />
              )}
            </View>
          )}
          {trailingAction ? (
            <View style={styles.compactTrailing}>{trailingAction}</View>
          ) : null}
        </Pressable>
      );
    }

    return (
      <Pressable
        onPress={handlePress}
        onLongPress={handleLongPress}
        style={[styles.card, { backgroundColor: Colors.ui.card }]}
      >
        <View style={styles.titleRow}>
          {isMultiSelectMode && canSelect && (
            <AnimatedCheckbox isSelected={isSelected} />
          )}
          <View style={styles.titleContainer}>
            <View style={styles.titleInnerRow}>
              <Text
                style={[styles.title, { color: Colors.ui.text }]}
                numberOfLines={1}
              >
                {title}
              </Text>
            </View>
            {locationName && (
              <Text
                style={[
                  styles.locationSubtitle,
                  { color: Colors.ui.textSecondary },
                ]}
                numberOfLines={1}
              >
                {locationName}
              </Text>
            )}
          </View>
          <View style={styles.timeContainer}>
            {isSeriesCard && (
              <Badge
                text={formattedSeriesCount!}
                backgroundColor={Colors.ui.separator}
                textColor={Colors.ui.textSecondary}
                showBorder
                borderColor={Colors.ui.border}
                borderWidth={1}
                icon={
                  <Feather
                    name="layers"
                    size={12}
                    color={Colors.ui.textSecondary}
                  />
                }
              />
            )}
            <Text
              style={[styles.shortTimeText, { color: Colors.ui.textSecondary }]}
            >
              {shortTimeAgo(createdAt)}
            </Text>
          </View>
        </View>

        <DepartmentRow department={department} />
        <UserRow user={assignee} />
        <ProjectRow projectName={projectName} />
        <EquipmentRow equipmentName={equipmentName} />
        <View style={styles.tagsContainer}>
          {convertedToIncident && (
            <View
              style={[
                styles.incidentBadge,
                {
                  backgroundColor: Colors.iconBg.red,
                  borderColor: Colors.red.medium,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="shield-half-full"
                size={14}
                color={Colors.red.medium}
              />
            </View>
          )}
          {dueDateTime && (
            <DueDateBadge
              dueDateTime={dueDateTime}
              isCompleted={!!completedAt}
              isCancelled={isCancelled}
            />
          )}
          {isRecurring && (
            <Badge
              text={"Recurring"}
              backgroundColor={Colors.iconBg.purple}
              textColor={Colors.purple.medium}
              icon={
                <Feather name="repeat" size={12} color={Colors.purple.medium} />
              }
            />
          )}
          {isPaused && (
            <Badge
              text={"Paused"}
              backgroundColor={Colors.iconBg.orange}
              textColor={Colors.orange.medium}
              icon={
                <Feather
                  name="pause-circle"
                  size={12}
                  color={Colors.orange.medium}
                />
              }
            />
          )}
          {urgent && !resolved && (
            <Badge
              text="Priority"
              backgroundColor={Colors.red.medium}
              textColor="white"
            />
          )}
          {isPrivate && (
            <Badge
              text="Private"
              backgroundColor={Colors.blue.midnight}
              textColor="white"
            />
          )}
          <Badge
            text={status?.label || ""}
            backgroundColor={status?.color}
            textColor={status?.textColor || "white"}
            icon={
              status?.icon ? (
                <Feather
                  name={status.icon as any}
                  size={12}
                  color={status.textColor || "white"}
                />
              ) : undefined
            }
          />
        </View>
      </Pressable>
    );
  },
);

export default PinCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 16,
    flex: 1,
    marginRight: 10,
    marginBottom: 2,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleContainer: {
    flex: 1,
    marginRight: 10,
  },
  titleInnerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  shortTimeText: {
    fontSize: 15,
    fontWeight: "400",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "100%",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    flex: 1,
  },
  deptInfoText: {
    fontSize: 12,
    flex: 1,
  },
  assigneeText: {
    fontSize: 12,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  incidentBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  checkboxWrapper: {
    marginRight: 10,
  },
  compactCard: {
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  compactContent: {
    flex: 1,
    gap: 2,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  compactMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  compactMetaText: {
    fontSize: 12,
    flexShrink: 1,
  },
  compactMetaDot: {
    fontSize: 12,
  },
  compactCompletedBy: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  compactCompletedByText: {
    fontSize: 11,
    fontWeight: "500",
  },
  compactIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 4,
  },
  compactTrailing: {
    marginLeft: 4,
  },
  compactAssignee: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
});
