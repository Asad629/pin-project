import type { Incident } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import type { Processed } from "hooks/map";
import { useEntityMarkers, useMapSetup } from "hooks/map";
import { useCallback } from "react";
import { EntityMapShell } from "shared/components/map";
import IncidentMarker from "shared/components/map/IncidentMarker";
import { mixpanel } from "src/mixpanel";
import OverlappingIncidentModal from "./OverlappingIncidentModal";

interface IncidentMapProps {
  filteredIncidents: Incident[];
  isFetching: boolean;
  setZoomToUser: (func: (() => void) | null) => void;
  setCanFocusUser: (canFocus: boolean) => void;
  setResetZoom: (func: (() => void) | null) => void;
}

const IncidentMapContent = ({
  filteredIncidents,
  isFetching,
  setZoomToUser,
  setCanFocusUser,
  setResetZoom,
}: IncidentMapProps) => {
  const router = useRouter();
  const { mapView, mapData, selectedLevel, isMountedRef, fetchSvg, colors } =
    useMapSetup({
      setZoomToUser,
      setCanFocusUser,
      setResetZoom,
    });

  const createMarkerHtml = useCallback(
    (_item: Processed<Incident>, ctx: { colors: any }) =>
      IncidentMarker(ctx.colors),
    [],
  );

  const onOverlapping = useCallback((items: Processed<Incident>[]) => {
    mixpanel.track("Overlapping Incidents Modal Shown", {
      incidentCount: items.length,
    });
  }, []);

  const { overlappingItems, showModal, handleModalDismiss } = useEntityMarkers({
    items: filteredIncidents,
    isFetching,
    createMarkerHtml,
    route: "/(protected)/incidents",
    mapView,
    mapData,
    selectedLevelId: selectedLevel?.id,
    isMountedRef,
    fetchSvg,
    colors,
    onOverlapping,
  });

  const modalIncidents = overlappingItems.map((inc) => ({
    id: inc.id,
    name: inc.title,
    caseId: inc.caseId,
  }));

  return (
    <OverlappingIncidentModal
      isVisible={showModal}
      onDismiss={handleModalDismiss}
      incidents={modalIncidents}
      onSelect={(id: string) => router.push(`/(protected)/incidents/${id}`)}
    />
  );
};

const IncidentMap = (props: IncidentMapProps) => (
  <EntityMapShell>
    <IncidentMapContent {...props} />
  </EntityMapShell>
);

export default IncidentMap;
