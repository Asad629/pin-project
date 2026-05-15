import type {
  ApiResponse,
  FormField,
  FormFieldValue,
} from "@pin/contracts/entities";
import type {
  BatchFormFieldsRequest,
  CreateFormFieldRequest,
  SubmitFormFieldValuesRequest,
  UpdateFormFieldRequest,
} from "@pin/contracts/pins";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";

export const createFormField = async (
  data: CreateFormFieldRequest,
): Promise<ApiResponse<FormField>> => {
  const response: AxiosResponse<ApiResponse<FormField>> = await apiClient.post(
    "/api/v1/form-fields",
    data,
  );
  return response.data;
};

export const updateFormField = async (
  id: string,
  data: UpdateFormFieldRequest,
): Promise<ApiResponse<FormField>> => {
  const response: AxiosResponse<ApiResponse<FormField>> = await apiClient.put(
    `/api/v1/form-fields/${id}`,
    data,
  );
  return response.data;
};

export const deleteFormField = async (id: string): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.delete(
    `/api/v1/form-fields/${id}`,
  );
  return response.data;
};

export const batchUpdateFormFields = async (
  pinId: string,
  fields: BatchFormFieldsRequest["fields"],
  updateScope?: BatchFormFieldsRequest["updateScope"],
): Promise<ApiResponse<FormField[]>> => {
  const response: AxiosResponse<ApiResponse<FormField[]>> = await apiClient.put(
    `/api/v1/form-fields/batch/${pinId}`,
    { fields, updateScope },
  );
  return response.data;
};

export const saveFormFieldValues = async (
  pinId: string,
  values: SubmitFormFieldValuesRequest["values"],
): Promise<ApiResponse<FormFieldValue[]>> => {
  const response: AxiosResponse<ApiResponse<FormFieldValue[]>> =
    await apiClient.post(`/api/v1/form-fields/values/${pinId}`, { values });
  return response.data;
};
