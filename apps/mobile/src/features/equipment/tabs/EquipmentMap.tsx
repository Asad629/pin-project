import type { Equipment } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import type { Processed } from "hooks/map";
import { useEntityMarkers, useMapSetup } from "hooks/map";
import { useCallback } from "react";
import { EntityMapShell } from "shared/components/map";
import EquipmentMarker from "shared/components/map/EquipmentMarker";
import EquipmentSelectionModal from "../components/EquipmentSelectionModal";

interface EquipmentMapProps {
  filteredEquipment: Equipment[];
  isFetching: boolean;
  setZoomToUser: (func: (() => void) | null) => void;
  setCanFocusUser: (canFocus: boolean) => void;
  setResetZoom: (func: (() => void) | null) => void;
}

const EquipmentMapContent = ({
  filteredEquipment,
  isFetching,
  setZoomToUser,
  setCanFocusUser,
  setResetZoom,
}: EquipmentMapProps) => {
  const router = useRouter();
  const { mapView, mapData, selectedLevel, isMountedRef, fetchSvg, colors } =
    useMapSetup({
      setZoomToUser,
      setCanFocusUser,
      setResetZoom,
    });

  const createMarkerHtml = useCallback(
    async (equipment: Processed<Equipment>, ctx: { fetchSvg: any }) => {
      const svgContent = await ctx.fetchSvg(equipment.equipmentType?.icon);
      return EquipmentMarker(equipment, svgContent);
    },
    [],
  );

  const { overlappingItems, showModal, handleModalDismiss } = useEntityMarkers({
    items: filteredEquipment,
    isFetching,
    createMarkerHtml,
    route: "/(protected)/equipment",
    mapView,
    mapData,
    selectedLevelId: selectedLevel?.id,
    isMountedRef,
    fetchSvg,
    colors,
  });

  return (
    <EquipmentSelectionModal
      isVisible={showModal}
      onDismiss={handleModalDismiss}
      equipment={overlappingItems}
      onEquipmentSelect={(id: string) =>
        router.push(`/(protected)/equipment/${id}`)
      }
    />
  );
};

const EquipmentMap = (props: EquipmentMapProps) => (
  <EntityMapShell>
    <EquipmentMapContent {...props} />
  </EntityMapShell>
);

export default EquipmentMap;
