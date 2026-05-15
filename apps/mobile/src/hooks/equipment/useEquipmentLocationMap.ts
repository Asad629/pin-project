import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner-native";
import { mixpanel } from "src/mixpanel";
import EquipmentMarker from "src/shared/components/map/EquipmentMarker";
import {
  useEquipmentFormActions,
  useEquipmentFormState,
} from "src/stores/equipmentFormStore";
import useMapSearch from "../map/useMapSearch";
import useDebounce from "../shared/useDebounce";
import useCreateEquipment from "./useCreateEquipment";
import useEquipmentDetails from "./useEquipmentDetails";

interface Location {
  latitude: number;
  longitude: number;
}

export const useEquipmentLocationMap = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { levelId, id: equipmentId } = params;
  const formState = useEquipmentFormState();
  const { resetEquipmentState } = useEquipmentFormActions();
  const { createEquipment } = useCreateEquipment();
  const { updateEquipment } = useEquipmentDetails(equipmentId as string);
  const isUpdateMode = !!equipmentId;

  const mapViewRef = useRef<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [locationName, setLocationName] = useState<string>("");
  const [coordinates, setCoordinates] = useState<Location>({
    latitude: 0,
    longitude: 0,
  });
  const [mappedinLocationId, setMappedinLocationId] = useState<
    string | undefined
  >();
  const [selectedLevelId, setSelectedLevelId] = useState<string | undefined>(
    levelId as string | undefined,
  );
  const [isErrorLocationName, setIsErrorLocationName] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Focus user state management
  const zoomToUserFuncRef = useRef<(() => Promise<void>) | null>(null);
  const [canFocusUser, setCanFocusUserState] = useState<boolean>(false);

  const setZoomToUser = useCallback((func: (() => Promise<void>) | null) => {
    zoomToUserFuncRef.current = func;
  }, []);

  const setCanFocusUser = useCallback((canFocus: boolean) => {
    setCanFocusUserState(canFocus);
  }, []);

  const focusOnUser = useCallback(async () => {
    if (zoomToUserFuncRef.current) {
      await zoomToUserFuncRef.current();
    }
  }, []);

  const { results, setResults, isSearching } = useMapSearch(
    mapViewRef,
    debouncedSearchQuery,
    searchQuery,
  );

  const handleSearchResultClick = async (location: any) => {
    try {
      const { mapView, mapData } = mapViewRef.current || {};
      if (!mapView || !mapData) return;

      setLocationName(location.name || "");
      setMappedinLocationId(location.id);
      setSearchQuery("");
      setResults([]);

      // Switch to correct floor if needed (levelIds already included from useMapSearch)
      const floorId = location.levelIds?.[0];
      if (floorId && floorId !== mapView.currentFloor?.id) {
        await mapView.setFloor(floorId);
      }

      // Update selected level ID
      if (floorId) {
        setSelectedLevelId(floorId);
      }

      const enterpriseLocations =
        mapData.getByType("enterprise-location") || [];
      const enterpriseLocation = enterpriseLocations.find(
        (el: any) => el.id === location.id,
      );

      if (!enterpriseLocation) {
        console.warn("Enterprise location not found in mapData");
        return;
      }

      const space = enterpriseLocation.spaces?.[0];

      if (!space?.center) {
        console.warn("No space or center found for location");
        return;
      }

      const coords = {
        latitude: space.center.latitude,
        longitude: space.center.longitude,
      };
      setCoordinates(coords);

      // Clear existing colors
      const allSpaces = mapData.getByType("space") || [];
      allSpaces.forEach((s: any) =>
        mapView.updateState(s, { color: "initial" }),
      );

      // Remove existing markers
      await mapView.Markers.removeAll();

      // Create coordinate and marker
      const coordinate = await mapView.createCoordinate({
        latitude: coords.latitude,
        longitude: coords.longitude,
        floorId: mapView.currentFloor.id,
      });

      const markerHtml = EquipmentMarker();
      await mapView.Markers.add(coordinate, markerHtml, {
        placement: "top",
        rank: "always-visible",
        interactive: false,
      });

      // Animate camera to location
      await mapView.Camera.animateTo(
        { center: coordinate, pitch: 0, zoomLevel: 19 },
        { duration: 1000 },
      );

      mixpanel.track("Equipment Location Selected", {
        method: "search",
      });
    } catch (error) {
      console.error("Error in handleSearchResultClick:", error);
    }
  };

  const handleMapClick = async (position: any, location: any) => {
    const { mapView, mapData } = mapViewRef.current || {};
    if (!mapView || !mapData) return;

    setCoordinates(position);

    // Clear existing colors
    const allSpaces = mapData.getByType("space") || [];
    allSpaces.forEach((s: any) => mapView.updateState(s, { color: "initial" }));

    // Extract location name and ID from location object (v6: EnterpriseLocation or Space)
    let locName = "Unspecified";
    let locationId = undefined;

    if (location) {
      locName = location.name || "Unspecified";
      locationId = location.id;
    }
    setLocationName(locName);
    setMappedinLocationId(locationId);

    // Update the selected level ID from current floor
    const floorId = mapView.currentFloor?.id;
    if (floorId) {
      setSelectedLevelId(floorId);
    }

    // Remove existing markers
    await mapView.Markers.removeAll();

    const coordinate = await mapView.createCoordinate({
      latitude: position.latitude,
      longitude: position.longitude,
      floorId: mapView.currentFloor.id,
    });

    const markerHtml = EquipmentMarker();
    await mapView.Markers.add(coordinate, markerHtml, {
      placement: "top",
      rank: "always-visible",
      interactive: false,
    });
  };

  const handleSubmit = async () => {
    if (!locationName.trim() && coordinates.latitude === 0) {
      setIsErrorLocationName(true);
      return;
    }

    setIsLoading(true);

    try {
      const locationCoordinates = `${coordinates.latitude},${coordinates.longitude}`;

      if (isUpdateMode && equipmentId) {
        // Update existing equipment
        const updateData = {
          coordinates: locationCoordinates,
          mappedinLocationId: mappedinLocationId || null,
          levelId: selectedLevelId || (levelId as string) || null,
        };

        await updateEquipment(updateData);

        mixpanel.track("Equipment Location Updated", {
          equipmentId,
          hasLocation: !!mappedinLocationId,
        });

        toast.success("Equipment location updated successfully");

        router.back();
      } else {
        // Create new equipment
        const equipmentData = {
          name: formState.name.trim(),
          equipmentTypeId: formState.selectedEquipmentType!.id,
          serialNumber: formState.serialNumber.trim() || undefined,
          modelName: formState.modelName.trim() || undefined,
          manufacturerId: formState.selectedManufacturer?.id,
          departmentIds: formState.selectedDepartments.map((d) => d.id),
          installDate: formState.installDate
            ? formState.installDate.toISOString()
            : undefined,
          endOfLifeDate: formState.endOfLifeDate
            ? formState.endOfLifeDate.toISOString()
            : undefined,
          condition: formState.condition,
          capitalCost: formState.capitalCost
            ? parseFloat(formState.capitalCost)
            : undefined,
          mediaIds: formState.media.map((m) => m.id),
          coordinates: locationCoordinates,
          mappedinLocationId: mappedinLocationId,
          levelId: selectedLevelId || (levelId as string),
        };

        const response = await createEquipment(equipmentData);

        mixpanel.track("Equipment Created", {
          equipmentId: response.data?.id,
          equipmentType: formState.selectedEquipmentType?.name,
          hasManufacturer: !!formState.selectedManufacturer,
          hasSerialNumber: !!formState.serialNumber.trim(),
          condition: formState.condition,
        });

        toast.success("Equipment created successfully", {
          action: {
            label: "View",
            onClick: () =>
              router.push(`/(protected)/equipment/${response.data?.id}`),
          },
        });

        resetEquipmentState();

        router.dismissTo("/more/equipment");
      }
    } catch (error) {
      console.error(
        `Error ${isUpdateMode ? "updating" : "creating"} equipment:`,
        error,
      );
      toast.error(`Failed to ${isUpdateMode ? "update" : "create"} equipment`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const hasValidLocation =
      locationName.trim().length > 0 || coordinates.latitude !== 0;
    setIsErrorLocationName(!hasValidLocation);
  }, [locationName, coordinates.latitude]);

  return {
    loading,
    isLoading,
    isSearching,
    results,
    isErrorLocationName,
    handleSubmit,
    handleSearchResultClick,
    mapViewRef,
    locationName,
    handleMapClick,
    canFocusUser,
    focusOnUser,
    setSearchQuery,
    setResults,
    setLoading,
    levelId: selectedLevelId || levelId,
    setZoomToUser,
    setCanFocusUser,
    equipmentName: formState.name,
  };
};
