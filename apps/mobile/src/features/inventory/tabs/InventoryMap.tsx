import type { Inventory } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { useEntityMarkers, useMapSetup } from "hooks/map";
import { useCallback } from "react";
import { EntityMapShell } from "shared/components/map";
import InventoryMarker from "shared/components/map/InventoryMarker";
import InventorySelectionModal from "../components/InventorySelectionModal";

interface InventoryMapProps {
  filteredInventory: Inventory[];
  isFetching: boolean;
  setZoomToUser: (func: (() => void) | null) => void;
  setCanFocusUser: (canFocus: boolean) => void;
  setResetZoom: (func: (() => void) | null) => void;
}

const InventoryMapContent = ({
  filteredInventory,
  isFetching,
  setZoomToUser,
  setCanFocusUser,
  setResetZoom,
}: InventoryMapProps) => {
  const router = useRouter();
  const { mapView, mapData, selectedLevel, isMountedRef, fetchSvg, colors } =
    useMapSetup({
      setZoomToUser,
      setCanFocusUser,
      setResetZoom,
    });

  const createMarkerHtml = useCallback(() => InventoryMarker(), []);

  const { overlappingItems, showModal, handleModalDismiss } = useEntityMarkers({
    items: filteredInventory,
    isFetching,
    createMarkerHtml,
    route: "/(protected)/inventory",
    mapView,
    mapData,
    selectedLevelId: selectedLevel?.id,
    isMountedRef,
    fetchSvg,
    colors,
  });

  return (
    <InventorySelectionModal
      isVisible={showModal}
      onDismiss={handleModalDismiss}
      inventory={overlappingItems}
      onInventorySelect={(id: string) =>
        router.push(`/(protected)/inventory/${id}`)
      }
    />
  );
};

const InventoryMap = (props: InventoryMapProps) => (
  <EntityMapShell>
    <InventoryMapContent {...props} />
  </EntityMapShell>
);

export default InventoryMap;
