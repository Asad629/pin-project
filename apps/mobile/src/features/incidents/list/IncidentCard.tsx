import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import type { User } from "@pin/contracts/entities";
import type { IncidentStatus, IncidentType } from "@pin/contracts/incidents";
import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Badge, UserAvatar } from "shared/components";
import { shortTimeAgo } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { INCIDENT_CONFIG } from "src/features/create-incident/config/incidentConfig";
import { getIncidentStatusConfig } from "src/features/incidents/constants/incidentStatusConfig";
import { useThemeColors } from "src/hooks/useThemeColors";

interface IncidentCardProps {
  title: string;
  caseId: string;
  createdAt: string;
  status: IncidentStatus;
  incidentType: IncidentType;
  incidentSubcategory?: string;
  assignee?: User | null;
  locationName?: string;
  reportCount?: number;
  onPress: () => void;
}

const IncidentCard = memo(
  ({
    title,
    caseId,
    createdAt,
    status,
    incidentType,
    incidentSubcategory,
    assignee,
    locationName,
    reportCount,
    onPress,
  }: IncidentCardProps) => {
    const Colors = useThemeColors();
    const statusConfig = getIncidentStatusConfig(Colors)[status];
    const typeConfig = INCIDENT_CONFIG[incidentType];

    return (
      <Pressable
        onPress={onPress}
        style={[styles.card, { backgroundColor: Colors.ui.card }]}
      >
        <View style={styles.titleRow}>
          <View style={styles.titleContainer}>
            <View style={styles.titleInnerRow}>
              <MaterialCommunityIcons
                name="shield-half-full"
                size={20}
                color={Colors.red.medium}
                style={styles.titleIcon}
              />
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
            <Text
              style={[styles.shortTimeText, { color: Colors.ui.textSecondary }]}
            >
              {shortTimeAgo(createdAt)}
            </Text>
          </View>
        </View>

        {assignee && (
          <View style={styles.infoRow}>
            <UserAvatar
              user={assignee}
              size={24}
              textStyle={{ fontSize: 9 }}
              borderRadius={12}
            />
            <Text
              style={[styles.infoText, { color: Colors.ui.textSecondary }]}
              numberOfLines={1}
            >
              {getFullName(assignee)}
            </Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Feather name="file-text" size={24} color={Colors.ui.textSecondary} />
          <Text
            style={[styles.infoText, { color: Colors.ui.textSecondary }]}
            numberOfLines={1}
          >
            {caseId}
          </Text>
        </View>

        <View style={styles.tagsContainer}>
          <Badge
            text={`${typeConfig.label}`}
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
          {incidentSubcategory && (
            <Badge
              text={incidentSubcategory}
              backgroundColor={Colors.iconBg.gray}
              textColor={Colors.ui.textSecondary}
              showBorder
              borderColor={Colors.ui.border}
              borderWidth={1}
            />
          )}
          <Badge
            text={statusConfig.label}
            backgroundColor={statusConfig.color}
            textColor={statusConfig.textColor}
            icon={
              <Feather
                name={statusConfig.icon as any}
                size={12}
                color={statusConfig.textColor}
              />
            }
          />
          {reportCount != null && reportCount > 0 && (
            <Badge
              text={`${reportCount}`}
              backgroundColor={Colors.iconBg.blue}
              textColor={Colors.blue.medium}
              icon={
                <Feather
                  name="file-text"
                  size={12}
                  color={Colors.blue.medium}
                />
              }
            />
          )}
        </View>
      </Pressable>
    );
  },
);

export default IncidentCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    padding: 16,
    gap: 10,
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
  titleIcon: {
    marginRight: 6,
  },
  title: {
    fontSize: 16,
    flex: 1,
    marginRight: 10,
    marginBottom: 2,
  },
  locationSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  timeContainer: {
    alignItems: "flex-end",
    gap: 2,
  },
  shortTimeText: {
    fontSize: 13,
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
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
});
