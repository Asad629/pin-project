import type { MediaOperation } from "@pin/contracts/common";
import type { LocationData } from "@pin/contracts/entities";
import type { UpdateLocationRequest } from "@pin/contracts/locations";
import { locationKeys } from "@pin/query-keys";
import { useMutation } from "@tanstack/react-query";
import {
  addEmergencyContact,
  deleteEmergencyContact,
  getLocationById,
  updateEmergencyContact,
  updateLocation,
  updateLocationMedia,
} from "../../services/locations";
import useEntityDetails from "../shared/useEntityDetails";
import { useInvalidation } from "../shared/useEntityMutation";

const useLocationDetails = (locationId: string) => {
  const { invalidateAll } = useInvalidation({
    detailKey: locationKeys.mobile.detail(locationId),
    listKeys: [locationKeys.all()],
  });

  const { data, isLoading, isFetching, refetch } =
    useEntityDetails<LocationData>({
      queryKey: locationKeys.mobile.details(),
      fetchFn: getLocationById,
      id: locationId,
      gcTime: 10 * 60 * 1000,
    });

  const updateLocationMutation = useMutation({
    mutationFn: (updateData: UpdateLocationRequest) =>
      updateLocation(locationId, updateData),
    onSuccess: invalidateAll,
  });

  const updateMediaMutation = useMutation({
    mutationFn: ({ operation, mediaIds }: MediaOperation) =>
      updateLocationMedia(locationId, operation, mediaIds),
    onSuccess: invalidateAll,
  });

  const addContactMutation = useMutation({
    mutationFn: (input: {
      name?: string;
      title?: string;
      phone?: string;
      email?: string;
    }) => addEmergencyContact(locationId, input),
    onSuccess: invalidateAll,
  });

  const updateContactMutation = useMutation({
    mutationFn: ({
      contactId,
      data: updateData,
    }: {
      contactId: string;
      data: {
        name?: string | null;
        title?: string | null;
        phone?: string | null;
        email?: string | null;
      };
    }) => updateEmergencyContact(locationId, contactId, updateData),
    onSuccess: invalidateAll,
  });

  const deleteContactMutation = useMutation({
    mutationFn: (contactId: string) =>
      deleteEmergencyContact(locationId, contactId),
    onSuccess: invalidateAll,
  });

  return {
    data,
    isLoading,
    isFetching,
    refetch,
    updateLocation: updateLocationMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    isUpdatingLocation: updateLocationMutation.isPending,
    addEmergencyContact: addContactMutation.mutateAsync,
    updateEmergencyContact: updateContactMutation.mutateAsync,
    deleteEmergencyContact: deleteContactMutation.mutateAsync,
  };
};

export default useLocationDetails;
