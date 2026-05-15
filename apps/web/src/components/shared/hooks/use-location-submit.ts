"use client";

import { transformFormDataToPayload } from "@/components/pins/create/utils/transform-data";
import { useCreatePin } from "@/components/pins/hooks/use-create-pin";
import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type { CreatePinFormData } from "@/lib/forms/pin";
import type { Equipment } from "@pin/contracts/entities";
import { useState } from "react";

interface LocationData {
  coordinates: string;
  levelId: string;
  mappedinLocationId: string | null;
}

interface PendingEquipmentLink {
  location: LocationData;
  equipment: Equipment[];
}

interface UseLocationSubmitConfig {
  currentUserId: string | undefined;
  equipment: Equipment | null;
  equipmentLocation: LocationData | null;
  buildFormData: (
    locationData: LocationData,
    equipmentOverride?: Equipment | null,
  ) => CreatePinFormData;
  additionalValidation?: () => string[];
  onSuccess: () => void;
}

export function useLocationSubmit({
  currentUserId,
  equipment,
  equipmentLocation,
  buildFormData,
  additionalValidation,
  onSuccess,
}: UseLocationSubmitConfig) {
  const { mutate: createPin, isPending } = useCreatePin();
  const { showAlert } = useAlert();
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [isLoadingLocationEquipment, setIsLoadingLocationEquipment] =
    useState(false);
  const [pendingEquipmentLink, setPendingEquipmentLink] =
    useState<PendingEquipmentLink | null>(null);

  const submitWithLocation = (
    locationData: LocationData,
    equipmentOverride?: Equipment | null,
  ) => {
    if (!currentUserId) return;

    const formData = buildFormData(locationData, equipmentOverride);
    const payload = transformFormDataToPayload(formData, currentUserId);

    createPin(payload, {
      onSuccess: () => {
        onSuccess();
        setLocationDialogOpen(false);
        setPendingEquipmentLink(null);
      },
      onError: () => {},
    });
  };

  const handleLocationSubmit = async (locationData: LocationData) => {
    if (!currentUserId) return;

    if (locationData.mappedinLocationId && !equipment) {
      try {
        setIsLoadingLocationEquipment(true);
        const response = await api.get<{
          data: Equipment[];
          meta: { totalCount: number };
        }>(`/locations/${locationData.mappedinLocationId}/equipment?limit=50`);
        if (response.data.length > 0) {
          setPendingEquipmentLink({
            location: locationData,
            equipment: response.data,
          });
          setLocationDialogOpen(false);
          return;
        }
      } catch {
        // proceed
      } finally {
        setIsLoadingLocationEquipment(false);
      }
    }

    submitWithLocation(locationData);
  };

  const handleEquipmentSubmit = () => {
    if (!currentUserId || !equipmentLocation) return;

    const errors = additionalValidation?.() ?? [];
    if (errors.length > 0) {
      showAlert(errors[0], "destructive");
      return;
    }

    submitWithLocation(equipmentLocation);
  };

  const handleOpenLocationPicker = () => {
    const errors = additionalValidation?.() ?? [];
    if (errors.length > 0) {
      showAlert(errors[0], "destructive");
      return;
    }
    setLocationDialogOpen(true);
  };

  return {
    isPending,
    locationDialogOpen,
    setLocationDialogOpen,
    pendingEquipmentLink,
    setPendingEquipmentLink,
    isLoadingLocationEquipment,
    submitWithLocation,
    handleLocationSubmit,
    handleEquipmentSubmit,
    handleOpenLocationPicker,
  };
}
