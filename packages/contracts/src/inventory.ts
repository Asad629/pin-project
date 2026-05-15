import { z } from "zod";
import {
  paginationQuerySchema,
  uploadedAssetFileSchema,
  uuidSchema,
} from "./common.js";
import { inventoryStockStatusValues } from "./inventory.values.js";

export { inventoryStockStatusValues } from "./inventory.values.js";

export const inventoryStockStatusSchema = z.enum(inventoryStockStatusValues);

export const inventoryListQuerySchema = z.object({
  departmentIds: z
    .string()
    .optional()
    .transform((val) => val?.split(",").filter(Boolean)),
  categoriesIds: z
    .string()
    .optional()
    .transform((val) => val?.split(",").filter(Boolean)),
  supplierId: uuidSchema.optional(),
  status: z
    .string()
    .optional()
    .transform((val) =>
      val
        ?.split(",")
        .filter(Boolean)
        .filter((status): status is InventoryStockStatus =>
          inventoryStockStatusValues.includes(status as InventoryStockStatus),
        ),
    ),
  levelId: z.string().optional(),
  ...paginationQuerySchema,
});

export const inventoryListByDepartmentQuerySchema = z.object({
  departmentIds: z
    .string()
    .optional()
    .transform((val) =>
      val
        ?.split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
});

const referenceListQuerySchema = {
  q: z.string().trim().optional(),
  ...paginationQuerySchema,
};

export const inventoryCategoryListQuerySchema = z.object(
  referenceListQuerySchema,
);

export const supplierListQuerySchema = z.object(referenceListQuerySchema);

export const createInventoryRequestSchema = z.object({
  name: z.string().min(1).trim(),
  internalId: z.string().trim().optional(),
  physicalLocation: z.string().trim().optional(),
  quantityOnHand: z.number().int().default(0),
  maxQuantityOnHand: z.number().int().optional(),
  minThreshold: z.number().int().optional(),
  unit: z.string().optional(),
  costPerUnit: z.number().optional(),
  departmentId: uuidSchema,
  categoryId: uuidSchema,
  supplierId: uuidSchema.optional(),
  equipmentId: uuidSchema.optional(),
  mappedinLocationId: z.string().optional(),
  coordinates: z.string().optional(),
  levelId: z.string().optional(),
  mediaIds: z.array(z.string()).optional(),
});

export const updateInventoryRequestSchema = z.object({
  name: z.string().min(1).trim().optional(),
  internalId: z.string().trim().optional(),
  physicalLocation: z.string().trim().optional(),
  quantityOnHand: z.number().int().default(0),
  maxQuantityOnHand: z.number().int().optional(),
  minThreshold: z.number().int().optional(),
  unit: z.string().optional(),
  costPerUnit: z.number().optional(),
  departmentId: uuidSchema.optional(),
  categoryId: uuidSchema.optional(),
  supplierId: uuidSchema.optional(),
  equipmentId: uuidSchema.nullable().optional(),
  locationId: uuidSchema.optional(),
  mappedinLocationId: z.string().nullable().optional(),
  coordinates: z.string().optional(),
  levelId: z.string().nullable().optional(),
  mediaIds: z.array(z.string()).optional(),
  notes: z.string().trim().optional(),
});

export const inventoryCategoryRequestSchema = z.object({
  name: z.string().min(1).trim(),
});

export const createSupplierRequestSchema = z.object({
  name: z.string().min(1).trim(),
  logo: z.string().optional(),
  logoFile: z.array(uploadedAssetFileSchema).optional(),
});

export const updateSupplierRequestSchema = z.object({
  name: z.string().trim().min(1).optional(),
  logo: z.string().optional(),
  logoFile: z.array(uploadedAssetFileSchema).optional(),
});

export type InventoryStockStatus = z.infer<typeof inventoryStockStatusSchema>;
export type InventoryListQuery = z.infer<typeof inventoryListQuerySchema>;
export type InventoryListByDepartmentQuery = z.infer<
  typeof inventoryListByDepartmentQuerySchema
>;
export type InventoryCategoryListQuery = z.infer<
  typeof inventoryCategoryListQuerySchema
>;
export type SupplierListQuery = z.infer<typeof supplierListQuerySchema>;
export type CreateInventoryRequest = z.input<
  typeof createInventoryRequestSchema
>;
export type UpdateInventoryRequest = z.input<
  typeof updateInventoryRequestSchema
>;
export type InventoryCategoryRequest = z.infer<
  typeof inventoryCategoryRequestSchema
>;
export type CreateSupplierRequest = z.infer<typeof createSupplierRequestSchema>;
export type UpdateSupplierRequest = z.infer<typeof updateSupplierRequestSchema>;
