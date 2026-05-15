import type { PaginatedResponse } from "@pin/contracts/common";
import type {
  EmergencyContact,
  LocationData,
  LocationEquipmentResponse,
  LocationPinsResponse,
  PaginatedSearchParams,
} from "@pin/contracts/entities";
import type {
  CreateEmergencyContactRequest,
  UpdateEmergencyContactRequest,
  UpdateLocationRequest,
} from "@pin/contracts/locations";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";
import { createEntityService } from "./entityService";

interface LocationFilterOptions {
  buildings: string[];
  levels: string[];
}

export const getLocationFilterOptions =
  async (): Promise<LocationFilterOptions> => {
    const response: AxiosResponse<{ data: LocationFilterOptions }> =
      await apiClient.get("/api/v1/locations/filters");
    return response.data.data;
  };

const locationService = createEntityService<LocationData>("/api/v1/locations");

interface GetLocationsParams {
  limit?: number;
  offset?: number;
}

export const getLocations = async (
  params: GetLocationsParams = {},
): Promise<PaginatedResponse<LocationData>> => {
  const response: AxiosResponse<PaginatedResponse<LocationData>> =
    await apiClient.get("/api/v1/locations", { params });
  return response.data;
};

export const getLocationById = locationService.getById;

export const updateLocation = (
  locationId: string,
  updateData: UpdateLocationRequest,
) => locationService.update(locationId, updateData);

export const updateLocationMedia = locationService.updateMedia;

export const searchLocations = async (
  params: PaginatedSearchParams,
): Promise<PaginatedResponse<LocationData>> => {
  const response: AxiosResponse<PaginatedResponse<LocationData>> =
    await apiClient.get("/api/v1/locations/search", {
      params: { q: params.query, limit: params.limit, offset: params.offset },
    });
  return response.data;
};

interface GetLocationItemsParams {
  limit?: number;
  offset?: number;
  completed?: boolean;
}

export const getLocationPins = async (
  locationId: string,
  params: GetLocationItemsParams = {},
): Promise<LocationPinsResponse> => {
  const response: AxiosResponse<LocationPinsResponse> = await apiClient.get(
    `/api/v1/locations/${locationId}/pins`,
    { params },
  );
  return response.data;
};

export const getLocationEquipment = async (
  locationId: string,
  params: GetLocationItemsParams = {},
): Promise<LocationEquipmentResponse> => {
  const response: AxiosResponse<LocationEquipmentResponse> =
    await apiClient.get(`/api/v1/locations/${locationId}/equipment`, {
      params,
    });
  return response.data;
};

export const addEmergencyContact = async (
  locationId: string,
  data: CreateEmergencyContactRequest,
): Promise<EmergencyContact> => {
  const response = await apiClient.post<{ data: EmergencyContact }>(
    `/api/v1/locations/${locationId}/emergency-contacts`,
    data,
  );
  return response.data.data;
};

export const updateEmergencyContact = async (
  locationId: string,
  contactId: string,
  data: UpdateEmergencyContactRequest,
): Promise<EmergencyContact> => {
  const response = await apiClient.put<{ data: EmergencyContact }>(
    `/api/v1/locations/${locationId}/emergency-contacts/${contactId}`,
    data,
  );
  return response.data.data;
};

export const deleteEmergencyContact = async (
  locationId: string,
  contactId: string,
): Promise<void> => {
  await apiClient.delete(
    `/api/v1/locations/${locationId}/emergency-contacts/${contactId}`,
  );
};
