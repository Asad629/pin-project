import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import { Image } from "expo-image";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Badge,
  CollapsibleSection,
  DepartmentIcon,
  Spinner,
  UserAvatar,
} from "shared/components";
import { PinAttachments } from "shared/components/Images";
import SingleLocationMapView from "shared/components/map/SingleLocationMapView";
import Divider from "shared/components/ui/Divider";
import { getFullName } from "shared/utils/name";
import { useEquipmentDetails } from "src/hooks/equipment";
import { useThemeColors } from "src/hooks/useThemeColors";
import LocationSection from "src/shared/components/LocationSection";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getConditionColor, getConditionLabel } from "../../utils";

interface InfoProps {
  equipmentId: string;
}

interface InfoRowProps {
  label: string;
  value?: string;
  badge?: {
    text: string;
    backgroundColor: string;
    textColor?: string;
  };
}

const InfoRow = ({ label, value, badge }: InfoRowProps) => {
  const Colors = useThemeColors();
  return (
    <View style={styles.infoRowColumn}>
      <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
        {label}
      </Text>
      <View style={styles.infoContent}>
        {badge ? (
          <Badge
            text={badge.text}
            backgroundColor={badge.backgroundColor}
            textColor={badge.textColor || "white"}
          />
        ) : (
          <Text
            selectable={true}
            style={[styles.text, { color: Colors.ui.textSecondary }]}
          >
            {value || "Not specified"}
          </Text>
        )}
      </View>
    </View>
  );
};

const formatDate = (dateString?: string): string => {
  if (!dateString) return "Not specified";
  return new Date(dateString).toLocaleDateString();
};

export default function Info({ equipmentId }: InfoProps) {
  const Colors = useThemeColors();
  const { equipment, isLoading, updateMedia, refetch } =
    useEquipmentDetails(equipmentId);
  const levels = useLevels();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleUploadComplete = async (newMedia: Media[]) => {
    try {
      const newMediaIds = newMedia.map((m) => m.id);

      await updateMedia({
        operation: "add",
        mediaIds: newMediaIds,
      });
    } catch (error) {
      console.log(error, "error in handleUploadComplete");
    }
  };

  const handleRemoveMedia = async (removedMedia: Media) => {
    try {
      if (removedMedia?.id) {
        await updateMedia({
          operation: "remove",
          mediaIds: [removedMedia.id],
        });
      }
    } catch (error) {
      console.log(error, "error in handleRemoveImage");
    }
  };

  if (isLoading && !equipment) {
    return <Spinner />;
  }

  if (!equipment && !isLoading) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: Colors.ui.textMuted }]}>
          Equipment not found
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.headerContainer}>
        <View style={styles.headerContent}>
          <Text
            selectable={true}
            style={[styles.equipmentTitle, { color: Colors.ui.text }]}
          >
            {equipment.name}
          </Text>
          <Text
            selectable={true}
            style={[styles.equipmentType, { color: Colors.ui.textSecondary }]}
          >
            {equipment.equipmentType.name}
          </Text>
          <TouchableOpacity
            style={[
              styles.conditionBadge,
              {
                backgroundColor: getConditionColor(equipment.condition, Colors)
                  .backgroundColor,
              },
            ]}
            onPress={() =>
              router.push(`/equipment/${equipmentId}/change-condition`)
            }
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.conditionBadgeText,
                {
                  color: getConditionColor(equipment.condition, Colors)
                    .textColor,
                },
              ]}
            >
              {getConditionLabel(equipment.condition)}
            </Text>
            <Feather
              name="chevron-down"
              size={14}
              color={getConditionColor(equipment.condition, Colors).textColor}
            />
          </TouchableOpacity>
        </View>
      </View>

      <LocationSection
        locationName={
          equipment?.coordinates
            ? formatLocationWithLevel(
                equipment?.location?.name || "",
                equipment.levelId,
                levels,
              )
            : ""
        }
        hasCoordinates={!!equipment?.coordinates && !!equipment?.levelId}
        hasLinkedLocation={!!equipment?.location?.id}
        onViewMap={() => {
          if (equipment?.coordinates) {
            router.push(`/equipment/${equipmentId}/see-location`);
          }
        }}
        onViewLocationDetail={() => {
          if (equipment?.location?.id) {
            router.push(`/locations/${equipment.location.id}`);
          }
        }}
        mapPreview={
          equipment?.coordinates && equipment?.levelId ? (
            <SingleLocationMapView
              floorId={equipment.levelId}
              coordinates={{
                x: Number(equipment.coordinates.split(",")[0]),
                y: Number(equipment.coordinates.split(",")[1]),
              }}
              marker={{ type: "equipment", equipment }}
              locationName={equipment?.location?.name || equipment?.name}
            />
          ) : undefined
        }
      />

      <CollapsibleSection title="Details">
        <InfoRow label="Serial Number" value={equipment.serialNumber} />
        <Divider />

        <InfoRow label="Model" value={equipment.modelName} />
        <Divider />

        <InfoRow
          label="Capital Cost"
          value={
            equipment.capitalCost != null
              ? new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(Number(equipment.capitalCost))
              : undefined
          }
        />
        <Divider />

        <View style={styles.infoRowColumn}>
          <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
            Manufacturer
          </Text>
          {equipment.manufacturer ? (
            <View style={styles.manufacturerRow}>
              <Text
                selectable={true}
                style={[styles.text, { color: Colors.ui.textSecondary }]}
              >
                {equipment.manufacturer.name}
              </Text>
              {equipment.manufacturer.logo && (
                <View
                  style={[
                    styles.manufacturerLogoContainer,
                    { backgroundColor: Colors.ui.card },
                  ]}
                >
                  <Image
                    source={{ uri: equipment.manufacturer.logo }}
                    style={styles.manufacturerLogo}
                    contentFit="contain"
                  />
                </View>
              )}
            </View>
          ) : (
            <Text
              selectable={true}
              style={[styles.text, { color: Colors.ui.textSecondary }]}
            >
              Not specified
            </Text>
          )}
        </View>
        <Divider />

        <View style={styles.infoRowColumn}>
          <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
            Departments
          </Text>
          {equipment.departments && equipment.departments.length > 0 ? (
            <View style={styles.infoContentWrap}>
              {equipment.departments.map((dept) => (
                <View key={dept.id} style={styles.departmentChip}>
                  <DepartmentIcon department={dept} />
                  <Text
                    selectable={true}
                    style={[styles.text, { color: Colors.ui.textSecondary }]}
                  >
                    {dept.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text
              selectable={true}
              style={[styles.text, { color: Colors.ui.textSecondary }]}
            >
              Not specified
            </Text>
          )}
        </View>
        <Divider />

        <View style={styles.infoRowColumn}>
          <Link
            href={{
              pathname: "/(protected)/user-info",
              params: {
                userId: equipment.createdBy.id,
              },
            }}
            asChild
          >
            <Pressable style={styles.infoRowWithChevron}>
              <View style={styles.infoRowContent}>
                <Text
                  style={[styles.infoLabel, { color: Colors.ui.textMuted }]}
                >
                  Created By
                </Text>
                <View style={styles.infoContent}>
                  <UserAvatar user={equipment.createdBy} />
                  <Text
                    selectable={true}
                    style={[styles.text, { color: Colors.ui.textSecondary }]}
                  >
                    {getFullName(equipment.createdBy)}
                  </Text>
                </View>
              </View>
              <Feather
                name="chevron-right"
                size={18}
                color={Colors.ui.textMuted}
              />
            </Pressable>
          </Link>
        </View>
        <Divider />

        <InfoRow
          label="Install Date"
          value={formatDate(equipment.installDate)}
        />
        <Divider />

        <InfoRow
          label="Last Maintenance"
          value={formatDate(equipment.lastMaintenanceDate)}
        />
        <Divider />

        <InfoRow
          label="End of Life"
          value={formatDate(equipment.endOfLifeDate)}
        />
        <Divider />

        <InfoRow label="Created" value={formatDate(equipment.createdAt)} />
      </CollapsibleSection>

      <PinAttachments
        media={equipment?.media || []}
        onUploadComplete={handleUploadComplete}
        onRemove={handleRemoveMedia}
        showDocumentOption
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 80,
    gap: 16,
  },
  infoRowColumn: {
    paddingVertical: 16,
  },
  infoRowWithChevron: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  infoContentWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  departmentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  notesContainer: {
    paddingVertical: 12,
  },
  notesText: {
    fontSize: 16,
    lineHeight: 22,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
  },
  headerContainer: {
    paddingTop: 8,
    paddingBottom: 4,
    paddingHorizontal: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 20,
  },
  headerContent: {
    flex: 1,
  },
  equipmentTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  equipmentType: {
    fontSize: 16,
    fontWeight: "500",
  },
  conditionBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginTop: 12,
    gap: 4,
  },
  conditionBadgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  manufacturerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  manufacturerLogoContainer: {
    borderRadius: 6,
    padding: 6,
  },
  manufacturerLogo: {
    maxWidth: 140,
    maxHeight: 56,
    minWidth: 70,
    minHeight: 35,
    borderRadius: 4,
  },
  sectionContainer: {
    borderRadius: 8,
    paddingHorizontal: 16,
    overflow: "hidden",
  },
});
