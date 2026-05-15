import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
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
import { EquipmentCard } from "src/features/equipment";
import { useInventoryDetails } from "src/hooks/inventory";
import { useThemeColors } from "src/hooks/useThemeColors";
import LocationSection from "src/shared/components/LocationSection";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import Quantities from "../../components/Quantities";

interface InfoProps {
  inventoryId: string;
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

const formatDateTime = (dateString?: string): string => {
  if (!dateString) return "Not specified";
  return new Date(dateString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function Info({ inventoryId }: InfoProps) {
  const Colors = useThemeColors();
  const { inventory, isLoading, updateMedia, refetch } =
    useInventoryDetails(inventoryId);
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

  if (isLoading && !inventory) {
    return <Spinner />;
  }

  if (!inventory && !isLoading) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: Colors.ui.textMuted }]}>
          Inventory not found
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
            style={[styles.inventoryTitle, { color: Colors.ui.text }]}
          >
            {inventory.name}
          </Text>
          {inventory.category?.name && (
            <Text
              selectable={true}
              style={[
                styles.inventoryCategory,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {inventory.category.name}
            </Text>
          )}
        </View>
      </View>

      <Quantities inventory={inventory} />

      <LocationSection
        locationName={
          inventory?.coordinates
            ? formatLocationWithLevel(
                inventory?.location?.name || "",
                inventory.levelId,
                levels,
              )
            : ""
        }
        hasCoordinates={!!inventory?.coordinates && !!inventory?.levelId}
        hasLinkedLocation={!!inventory?.location?.id}
        onViewMap={() => {
          if (inventory?.coordinates) {
            router.push(`/inventory/${inventoryId}/see-location`);
          }
        }}
        onViewLocationDetail={() => {
          if (inventory?.location?.id) {
            router.push(`/locations/${inventory.location.id}`);
          }
        }}
        mapPreview={
          inventory?.coordinates && inventory?.levelId ? (
            <SingleLocationMapView
              floorId={inventory.levelId}
              coordinates={{
                x: Number(inventory.coordinates.split(",")[0]),
                y: Number(inventory.coordinates.split(",")[1]),
              }}
              marker={{ type: "inventory", inventory }}
              locationName={inventory?.location?.name || inventory?.name}
            />
          ) : undefined
        }
      />

      {inventory?.equipment && (
        <EquipmentCard
          equipment={inventory.equipment}
          onPress={() => {
            router.push(`/(protected)/equipment/${inventory.equipment!.id}`);
          }}
          sectionTitle="Equipment"
        />
      )}

      <CollapsibleSection title="Details">
        <InfoRow label="Internal ID" value={inventory.internalId} />
        <Divider />

        <InfoRow label="Physical Location" value={inventory.physicalLocation} />
        <Divider />

        <View style={styles.infoRowColumn}>
          <Text style={[styles.infoLabel, { color: Colors.ui.textMuted }]}>
            Department
          </Text>
          {inventory.department ? (
            <View style={styles.infoContent}>
              <DepartmentIcon department={inventory.department} />
              <Text
                selectable={true}
                style={[styles.text, { color: Colors.ui.textSecondary }]}
              >
                {inventory.department.name}
              </Text>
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
                userId: inventory.createdBy.id,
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
                  <UserAvatar user={inventory.createdBy} />
                  <Text
                    selectable={true}
                    style={[styles.text, { color: Colors.ui.textSecondary }]}
                  >
                    {getFullName(inventory.createdBy)}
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

        <InfoRow label="Supplier" value={inventory.supplier?.name} />
        <Divider />

        <InfoRow
          label="Created At"
          value={formatDateTime(inventory.createdAt)}
        />
        <Divider />
        <InfoRow
          label="Last Updated"
          value={formatDateTime(inventory.updatedAt)}
        />
      </CollapsibleSection>

      <PinAttachments
        media={inventory?.media || []}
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
  text: {
    fontSize: 14,
    fontWeight: "500",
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
  inventoryTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  inventoryCategory: {
    fontSize: 16,
    fontWeight: "500",
  },
});
