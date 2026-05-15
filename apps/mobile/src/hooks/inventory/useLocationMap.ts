import type { Equipment } from "@pin/contracts/entities";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner-native";
import { mixpanel } from "src/mixpanel";
import { createInventory } from "src/services/inventory";
import InventoryMarker from "src/shared/components/map/InventoryMarker";
import { useInventoryFormActions, useInventoryFormState } from "stores";
import useMapSearch from "../map/useMapSearch";
import useDebounce from "../shared/useDebounce";
import useInventoryDetails from "./useInventoryDetails";

interface Location {
  latitude: number;
  longitude: number;
}

export const useLocationMap = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { levelId, id: inventoryId } = params;

  const formState = useInventoryFormState();
  const { resetInventoryState } = useInventoryFormActions();
  const { updateInventory } = useInventoryDetails(inventoryId as string);
  const isUpdateMode = !!inventoryId;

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

  const zoomToUserFuncRef = useRef<(() => Promise<void>) | null>(null);
  const [canFocusUser, setCanFocusUserState] = useState<boolean>(false);

  const setZoomToUser = useCallback((func: (() => Promise<void>) | null) => {
    zoomToUserFuncRef.current = func;
  }, []);

  const setCanFocusUser = useCallback((canFocus: boolean) => {
    setCanFocusUserState(canFocus);
  }, []);

  const focusOnUser = useCallback(async () => {
    if (zoomToUserFuncRef.current) await zoomToUserFuncRef.current();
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

      const floorId = location.levelIds?.[0];
      if (floorId && floorId !== mapView.currentFloor?.id) {
        await mapView.setFloor(floorId);
      }
      if (floorId) setSelectedLevelId(floorId);

      const enterpriseLocations =
        mapData.getByType("enterprise-location") || [];
      const enterpriseLocation = enterpriseLocations.find(
        (el: any) => el.id === location.id,
      );
      if (!enterpriseLocation) return;

      const space = enterpriseLocation.spaces?.[0];
      if (!space?.center) return;

      const coords = {
        latitude: space.center.latitude,
        longitude: space.center.longitude,
      };
      setCoordinates(coords);

      await mapView.Markers.removeAll();
      const coordinate = await mapView.createCoordinate({
        ...coords,
        floorId: mapView.currentFloor.id,
      });
      await mapView.Markers.add(coordinate, InventoryMarker(), {
        placement: "top",
        rank: "always-visible",
      });
      await mapView.Camera.animateTo(
        { center: coordinate, zoomLevel: 19 },
        { duration: 1000 },
      );

      mixpanel.track("Inventory Location Selected", { method: "search" });
    } catch (error) {
      console.error("Error in handleSearchResultClick:", error);
    }
  };

  const handleMapClick = async (position: any, location: any) => {
    const { mapView } = mapViewRef.current || {};
    if (!mapView) return;

    setCoordinates(position);
    setLocationName(location?.name || "Unspecified");
    setMappedinLocationId(location?.id);

    if (mapView.currentFloor?.id) setSelectedLevelId(mapView.currentFloor.id);

    await mapView.Markers.removeAll();
    const coordinate = await mapView.createCoordinate({
      ...position,
      floorId: mapView.currentFloor.id,
    });
    await mapView.Markers.add(coordinate, InventoryMarker(), {
      placement: "top",
      rank: "always-visible",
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
      if (isUpdateMode && inventoryId) {
        const updateData = {
          coordinates: locationCoordinates,
          mappedinLocationId: mappedinLocationId || null,
          levelId: selectedLevelId || (levelId as string) || null,
        };
        await updateInventory(updateData);
        router.back();
      } else {
        const inventoryData = {
          name: formState.name.trim(),
          internalId: formState.internalId.trim() || undefined,
          quantityOnHand: formState.quantityOnHand,
          maxQuantityOnHand: formState.maxQuantityOnHand || undefined,
          minThreshold: formState.minThreshold || undefined,
          unit: formState.unit.trim() || undefined,
          costPerUnit: formState.costPerUnit || undefined,
          physicalLocation: formState.physicalLocation,
          departmentId: formState.selectedDepartment!.id,
          categoryId: formState.selectedCategory!.id,
          supplierId: formState.selectedSupplier?.id,
          equipmentId: formState.selectedEquipment?.id,
          mappedinLocationId: mappedinLocationId,
          coordinates: locationCoordinates,
          levelId: selectedLevelId || (levelId as string) || null,
          mediaIds: formState.media.map((m) => m.id),
        };

        const response = await createInventory(inventoryData);

        mixpanel.track("Inventory Created", {
          inventoryId: response.id,
          category: formState.selectedCategory?.name,
          quantity: formState.quantityOnHand,
        });

        toast.success("Inventory created successfully", {
          action: {
            label: "View",
            onClick: () => router.push(`/(protected)/inventory/${response.id}`),
          },
        });

        resetInventoryState();
        router.dismissTo("/more/inventory");
      }
    } catch (error) {
      console.error("Error saving inventory:", error);
      toast.error("Failed to save inventory");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEquipmentSelected = async (equipment: Equipment) => {
    if (!equipment?.location && !equipment?.coordinates) return;
    const coords = equipment.coordinates?.split(",");
    const locationParams = {
      name: equipment?.location?.name ?? "",
      coordinates: coords
        ? { latitude: parseFloat(coords[0]), longitude: parseFloat(coords[1]) }
        : null,
      levelId: equipment?.levelId,
      mappedinLocationId: equipment?.location?.mappedinLocationId,
    };
    setLocationName(locationParams.name);
    setMappedinLocationId(locationParams.mappedinLocationId);
    setSelectedLevelId(locationParams.levelId);
    setCoordinates(locationParams.coordinates);
  };

  useEffect(() => {
    const hasValidLocation =
      locationName.trim().length > 0 || coordinates?.latitude !== 0;
    setIsErrorLocationName(!hasValidLocation);
  }, [locationName, coordinates?.latitude]);

  return {
    loading,
    isLoading,
    isSearching,
    results,
    isErrorLocationName,
    handleSubmit,
    handleSearchResultClick,
    handleEquipmentSelected,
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
    inventoryName: formState.name,
  };
};
