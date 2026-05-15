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
  UpdateScope,
} from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  batchUpdateFormFields,
  createFormField,
  deleteFormField,
  saveFormFieldValues,
  updateFormField,
} from "services/formFields";

const useFormFields = (pinId: string) => {
  const queryClient = useQueryClient();

  const invalidatePinDetails = () => {
    queryClient.invalidateQueries({ queryKey: pinKeys.mobile.detail(pinId) });
  };

  const createFieldMutation = useMutation<
    ApiResponse<FormField>,
    Error,
    CreateFormFieldRequest
  >({
    mutationFn: (data: CreateFormFieldRequest) => createFormField(data),
    onSuccess: invalidatePinDetails,
  });

  const updateFieldMutation = useMutation<
    ApiResponse<FormField>,
    Error,
    { id: string; data: UpdateFormFieldRequest }
  >({
    mutationFn: ({ id, data }) => updateFormField(id, data),
    onSuccess: invalidatePinDetails,
  });

  const deleteFieldMutation = useMutation<ApiResponse, Error, string>({
    mutationFn: (id: string) => deleteFormField(id),
    onSuccess: invalidatePinDetails,
  });

  const batchUpdateMutation = useMutation<
    ApiResponse<FormField[]>,
    Error,
    {
      pinId: string;
      fields: BatchFormFieldsRequest["fields"];
      updateScope?: UpdateScope;
    }
  >({
    mutationFn: ({ pinId, fields, updateScope }) =>
      batchUpdateFormFields(pinId, fields, updateScope),
    onSuccess: invalidatePinDetails,
  });

  const saveValuesMutation = useMutation<
    ApiResponse<FormFieldValue[]>,
    Error,
    { pinId: string; values: SubmitFormFieldValuesRequest["values"] }
  >({
    mutationFn: ({ pinId, values }) => saveFormFieldValues(pinId, values),
    onSuccess: invalidatePinDetails,
  });

  return {
    createFormField: createFieldMutation.mutateAsync,
    updateFormField: updateFieldMutation.mutateAsync,
    deleteFormField: deleteFieldMutation.mutateAsync,
    batchUpdateFormFields: batchUpdateMutation.mutateAsync,
    saveFormFieldValues: saveValuesMutation.mutateAsync,
    isCreating: createFieldMutation.isPending,
    isUpdating: updateFieldMutation.isPending,
    isDeleting: deleteFieldMutation.isPending,
    isBatchUpdating: batchUpdateMutation.isPending,
    isSavingValues: saveValuesMutation.isPending,
  };
};

export default useFormFields;
