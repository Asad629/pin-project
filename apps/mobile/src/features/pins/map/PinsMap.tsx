import type { Pin } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import type { Processed } from "hooks/map";
import { useEntityMarkers, useMapSetup } from "hooks/map";
import { useCallback } from "react";
import {
  CustomMarker,
  EntityMapShell,
  PinSelectionModal,
} from "shared/components";
import { mixpanel } from "src/mixpanel";

interface PinsMapProps {
  filteredPins: Pin[];
  isFetching: boolean;
  setZoomToUser: (func: (() => void) | null) => void;
  setCanFocusUser: (canFocus: boolean) => void;
  setResetZoom: (func: (() => void) | null) => void;
}

const PinsMapContent = ({
  filteredPins,
  isFetching,
  setZoomToUser,
  setCanFocusUser,
  setResetZoom,
}: PinsMapProps) => {
  const router = useRouter();
  const { mapView, mapData, selectedLevel, isMountedRef, fetchSvg, colors } =
    useMapSetup({
      setZoomToUser,
      setCanFocusUser,
      setResetZoom,
    });

  const createMarkerHtml = useCallback(
    async (pin: Processed<Pin>, ctx: { fetchSvg: any; colors: any }) => {
      const svg = await ctx.fetchSvg(pin.department?.icon);
      if (!svg)
        return '<div style="width: 40px; height: 40px; background: #666; border-radius: 50%;"></div>';
      return CustomMarker(pin.department, svg, "", pin?.isPrivate, ctx.colors);
    },
    [],
  );

  const onOverlapping = useCallback((items: Processed<Pin>[]) => {
    mixpanel.track("Overlapping Pins Modal Shown", { pinCount: items.length });
  }, []);

  const { overlappingItems, showModal, handleModalDismiss } = useEntityMarkers({
    items: filteredPins,
    isFetching,
    createMarkerHtml,
    route: "/(protected)/pins",
    mapView,
    mapData,
    selectedLevelId: selectedLevel?.id,
    isMountedRef,
    fetchSvg,
    colors,
    onOverlapping,
  });

  const modalPins = overlappingItems.map((pin) => ({
    id: pin.id,
    name: pin.title,
    department: pin.department,
  }));

  return (
    <PinSelectionModal
      isVisible={showModal}
      onDismiss={handleModalDismiss}
      pins={modalPins}
      onPinSelect={(pinId: string) => router.push(`/(protected)/pins/${pinId}`)}
    />
  );
};

const PinsMap = (props: PinsMapProps) => (
  <EntityMapShell>
    <PinsMapContent {...props} />
  </EntityMapShell>
);

export default PinsMap;
