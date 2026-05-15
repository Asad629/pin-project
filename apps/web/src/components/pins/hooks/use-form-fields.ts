import { api } from "@/lib/api";
import type { FormField, FormFieldValue } from "@pin/contracts/entities";
import type {
  BatchFormFieldsRequest,
  CreateFormFieldRequest,
  SubmitFormFieldValuesRequest,
  UpdateFormFieldRequest,
  UpdateScope,
} from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type { UpdateScope };

export function useFormFields(pinId: string) {
  const queryClient = useQueryClient();

  const invalidatePinDetails = () => {
    queryClient.invalidateQueries({ queryKey: pinKeys.detail(pinId) });
  };

  const createFieldMutation = useMutation({
    mutationFn: async (data: CreateFormFieldRequest) => {
      const response = await api.post<{ data: FormField }>(
        "/form-fields",
        data,
      );
      return response.data;
    },
    onSuccess: invalidatePinDetails,
  });

  const updateFieldMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateFormFieldRequest;
    }) => {
      const response = await api.put<{ data: FormField }>(
        `/form-fields/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: invalidatePinDetails,
  });

  const deleteFieldMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/form-fields/${id}`);
    },
    onSuccess: invalidatePinDetails,
  });

  const batchUpdateMutation = useMutation({
    mutationFn: async ({
      fields,
      updateScope,
    }: {
      fields: BatchFormFieldsRequest["fields"];
      updateScope?: UpdateScope;
    }) => {
      const response = await api.put<{ data: FormField[] }>(
        `/form-fields/batch/${pinId}`,
        { fields, updateScope },
      );
      return response.data;
    },
    onSuccess: invalidatePinDetails,
  });

  const saveValuesMutation = useMutation({
    mutationFn: async (values: SubmitFormFieldValuesRequest["values"]) => {
      const response = await api.post<{ data: FormFieldValue[] }>(
        `/form-fields/values/${pinId}`,
        { values },
      );
      return response.data;
    },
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
}
