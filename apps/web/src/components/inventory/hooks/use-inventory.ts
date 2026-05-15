import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import {
  useCreateMutation,
  useDeleteMutation,
  useEntityDetails,
  useUpdateMutation,
} from "@/lib/hooks";
import type {
  Inventory,
  InventoryCategory,
  InventoryCategoryListResponse,
  InventoryFilters,
  InventoryListResponse,
  PaginatedInventoryFilters,
  Supplier,
  SupplierListResponse,
} from "@pin/contracts/entities";
import type {
  CreateInventoryRequest,
  CreateSupplierRequest,
  InventoryCategoryRequest,
  UpdateSupplierRequest,
} from "@pin/contracts/inventory";
import { inventoryKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface ReferenceListParams {
  q?: string;
  limit: number;
  offset: number;
}

function buildReferenceListParams(params: ReferenceListParams) {
  const searchParams = new URLSearchParams({
    limit: String(params.limit),
    offset: String(params.offset),
  });

  const q = params.q?.trim();
  if (q) searchParams.set("q", q);

  return searchParams;
}

export function useInventoryCategories() {
  return useQuery({
    queryKey: inventoryKeys.categories(),
    queryFn: async () => {
      const response = await api.get<{ data: InventoryCategory[] }>(
        "/inventory/categories",
      );
      return response.data || [];
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function usePaginatedInventoryCategories(params: ReferenceListParams) {
  return useQuery({
    queryKey: inventoryKeys.categories(params),
    queryFn: async () => {
      const searchParams = buildReferenceListParams(params);
      return api.get<InventoryCategoryListResponse>(
        `/inventory/categories?${searchParams.toString()}`,
      );
    },
  });
}

export function useCreateInventoryCategory() {
  return useCreateMutation<InventoryCategoryRequest, InventoryCategory>(
    "/inventory/categories",
    {
      invalidateKeys: [inventoryKeys.categories()],
      entityName: "Inventory category",
    },
  );
}

export function useUpdateInventoryCategory() {
  return useUpdateMutation<InventoryCategoryRequest, InventoryCategory>(
    "/inventory/categories",
    {
      invalidateKeys: [inventoryKeys.categories()],
      extraInvalidateKeys: (variables) => [
        inventoryKeys.category(variables.id),
      ],
      entityName: "Inventory category",
    },
  );
}

export function useDeleteInventoryCategory() {
  return useDeleteMutation("/inventory/categories", {
    invalidateKeys: [inventoryKeys.categories()],
    entityName: "Inventory category",
  });
}

export function useSuppliers() {
  return useQuery({
    queryKey: inventoryKeys.suppliers(),
    queryFn: async () => {
      const response = await api.get<{ data: Supplier[] }>(
        "/inventory/suppliers",
      );
      return response.data || [];
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function usePaginatedSuppliers(params: ReferenceListParams) {
  return useQuery({
    queryKey: inventoryKeys.suppliers(params),
    queryFn: async () => {
      const searchParams = buildReferenceListParams(params);
      return api.get<SupplierListResponse>(
        `/inventory/suppliers?${searchParams.toString()}`,
      );
    },
  });
}

export function useCreateSupplier() {
  return useCreateMutation<CreateSupplierRequest, Supplier>(
    "/inventory/suppliers",
    {
      invalidateKeys: [inventoryKeys.suppliers()],
      entityName: "Supplier",
    },
  );
}

export function useUpdateSupplier() {
  return useUpdateMutation<UpdateSupplierRequest, Supplier>(
    "/inventory/suppliers",
    {
      invalidateKeys: [inventoryKeys.suppliers()],
      extraInvalidateKeys: (variables) => [
        inventoryKeys.supplier(variables.id),
      ],
      entityName: "Supplier",
    },
  );
}

export function useDeleteSupplier() {
  return useDeleteMutation("/inventory/suppliers", {
    invalidateKeys: [inventoryKeys.suppliers()],
    entityName: "Supplier",
  });
}

export function useInventory(departmentIds?: string[]) {
  return useQuery({
    queryKey: inventoryKeys.byDepartment(departmentIds?.join(",")),
    queryFn: async () => {
      const params =
        departmentIds && departmentIds.length > 0
          ? `?departmentIds=${departmentIds.join(",")}`
          : "";
      const response = await api.get<{ data: Inventory[] }>(
        `/inventory${params}`,
      );
      return response.data || [];
    },
  });
}

function buildInventoryFilterParams(
  filters: InventoryFilters | PaginatedInventoryFilters,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.categoriesIds?.length) {
    params.set("categoriesIds", filters.categoriesIds.join(","));
  }
  if (filters.status) {
    params.set(
      "status",
      Array.isArray(filters.status) ? filters.status.join(",") : filters.status,
    );
  }
  if (filters.departmentIds?.length) {
    params.set("departmentIds", filters.departmentIds.join(","));
  }
  if (filters.levelId) params.set("levelId", filters.levelId);

  if ("limit" in filters && filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }
  if ("offset" in filters && filters.offset !== undefined) {
    params.set("offset", String(filters.offset));
  }

  return params;
}

export function useInventoryList(filters?: Partial<PaginatedInventoryFilters>) {
  const effectiveFilters: PaginatedInventoryFilters = {
    ...filters,
  };

  return useQuery({
    queryKey: inventoryKeys.list(effectiveFilters),
    queryFn: async () => {
      const params = buildInventoryFilterParams(effectiveFilters);
      const response = await api.get<InventoryListResponse>(
        `/inventory/list?${params.toString()}`,
      );
      return response;
    },
  });
}

export function useMapInventory(filters?: Partial<InventoryFilters>) {
  const effectiveFilters: InventoryFilters = {
    ...filters,
  };

  return useQuery({
    queryKey: inventoryKeys.map(effectiveFilters),
    queryFn: async () => {
      const params = buildInventoryFilterParams(effectiveFilters);
      const response = await api.get<InventoryListResponse>(
        `/inventory/map?${params.toString()}`,
      );
      return response;
    },
    enabled: !!filters?.levelId,
  });
}

export function useInventoryItemDetails(id: string | null) {
  return useEntityDetails<Inventory>(inventoryKeys.details(), "/inventory", id);
}

export function useInventoryCategoryDetails(id: string) {
  return useEntityDetails<InventoryCategory>(
    inventoryKeys.category(),
    "/inventory/categories",
    id,
  );
}

export function useInventoryByCategory(
  categoryId: string,
  page = 0,
  pageSize = 25,
) {
  return useQuery({
    queryKey: inventoryKeys.byCategory(categoryId, page, pageSize),
    queryFn: async () => {
      const params = new URLSearchParams({
        categoriesIds: categoryId,
        limit: String(pageSize),
        offset: String(page * pageSize),
      });
      return api.get<InventoryListResponse>(
        `/inventory/list?${params.toString()}`,
      );
    },
    enabled: !!categoryId,
  });
}

export function useSupplierDetails(id: string) {
  return useEntityDetails<Supplier>(
    inventoryKeys.supplier(),
    "/inventory/suppliers",
    id,
  );
}

export function useInventoryBySupplier(
  supplierId: string,
  page = 0,
  pageSize = 25,
) {
  return useQuery({
    queryKey: inventoryKeys.bySupplier(supplierId, page, pageSize),
    queryFn: async () => {
      const params = new URLSearchParams({
        supplierId,
        limit: String(pageSize),
        offset: String(page * pageSize),
      });
      return api.get<InventoryListResponse>(
        `/inventory/list?${params.toString()}`,
      );
    },
    enabled: !!supplierId,
  });
}

export function useCreateInventory() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: CreateInventoryRequest) => {
      const response = await api.post<{ data: Inventory }>("/inventory", data);
      return response.data;
    },
    onSuccess: (inventory) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all() });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
      showAlert("Inventory created successfully", "default");
      router.replace(`/inventory/${inventory.id}`);
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to create inventory", "destructive");
    },
  });
}
