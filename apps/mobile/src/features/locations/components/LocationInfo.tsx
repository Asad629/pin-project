import type { Media } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet } from "react-native";
import EmergencyContactsList from "shared/components/EmergencyContactsList";
import { PinAttachments } from "shared/components/Images";
import LocationHighlightMapView from "shared/components/map/LocationHighlightMapView";
import MapPreviewCard from "shared/components/map/MapPreviewCard";
import useLocationDetails from "src/hooks/locations/useLocationDetails";
import { useThemeColors } from "src/hooks/useThemeColors";
import LocationDetails from "./LocationDetails";
import LocationHeader from "./LocationHeader";

interface LocationInfoProps {
  locationId: string;
  onTabChange?: (tab: "location" | "pins" | "equipment") => void;
}

export default function LocationInfo({
  locationId,
  onTabChange,
}: LocationInfoProps) {
  const Colors = useThemeColors();
  const { data, refetch, updateMedia } = useLocationDetails(locationId);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleUploadComplete = async (newMedia: Media[]) => {
    try {
      const newMediaIds = newMedia.map((m) => m.id);

      await updateMedia({
        operation: "add",
        mediaIds: newMediaIds,
      });
    } catch (error) {
      console.error("Failed to update location media:", error);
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
      console.error("Failed to remove location image:", error);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <LocationHeader
        locationName={data?.name || ""}
        pinsCount={data?.pinsCount}
        equipmentCount={data?.equipmentCount}
        onPinsPress={() => onTabChange?.("pins")}
        onEquipmentPress={() => onTabChange?.("equipment")}
      />

      {data?.mappedinLocationId && data?.levelIds?.length > 0 && (
        <MapPreviewCard
          onPress={() => router.push(`/locations/${locationId}/see-location`)}
        >
          <LocationHighlightMapView
            mappedinLocationId={data.mappedinLocationId}
            levelId={data.levelIds[0]}
          />
        </MapPreviewCard>
      )}

      {data && <LocationDetails data={data} />}

      <PinAttachments
        media={data?.media || []}
        onUploadComplete={handleUploadComplete}
        onRemove={handleRemoveMedia}
        showDocumentOption
      />

      <EmergencyContactsList contacts={data?.emergencyContacts || []} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    gap: 16,
    padding: 16,
    paddingBottom: 80,
  },
});
