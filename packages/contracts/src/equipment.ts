import { z } from "zod";
import {
  paginationQuerySchema,
  uploadedAssetFileSchema,
  uuidSchema,
} from "./common.js";
import {
  equipmentConditionValues,
  equipmentLogActionValues,
} from "./equipment.values.js";

export {
  equipmentConditionValues,
  equipmentLogActionValues,
} from "./equipment.values.js";

export const equipmentConditionSchema = z.enum(equipmentConditionValues);
export const equipmentLogActionSchema = z.enum(equipmentLogActionValues);

export const equipmentListQuerySchema = z.object({
  condition: equipmentConditionSchema.optional(),
  equipmentTypeId: z.string().optional(),
  departmentIds: z
    .string()
    .optional()
    .transform((val) => val?.split(",").filter(Boolean)),
  building: z.string().optional(),
  levelId: z.string().optional(),
  locationId: z.string().optional(),
  endOfLifeYear: z.coerce.number().int().optional(),
  ...paginationQuerySchema,
});

export const equipmentListByDepartmentQuerySchema = z.object({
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

export const equipmentTypeListQuerySchema = z.object(referenceListQuerySchema);

export const manufacturerListQuerySchema = z.object(referenceListQuerySchema);

export const createEquipmentRequestSchema = z.object({
  name: z.string().min(1).trim(),
  equipmentTypeId: uuidSchema,
  serialNumber: z.string().trim().optional(),
  modelName: z.string().trim().optional(),
  manufacturerId: uuidSchema.nullable().optional(),
  installDate: z.string().datetime().optional(),
  endOfLifeDate: z.string().datetime().optional(),
  condition: equipmentConditionSchema.optional(),
  mediaIds: z.array(z.string()).optional(),
  capitalCost: z.coerce.number().min(0).nullable().optional(),
  coordinates: z.string().optional(),
  mappedinLocationId: z.string().optional(),
  levelId: z.string().optional(),
  departmentIds: z.array(uuidSchema).optional(),
});

export const updateEquipmentRequestSchema = z.object({
  name: z.string().min(1).trim().optional(),
  equipmentTypeId: uuidSchema.optional(),
  serialNumber: z.string().trim().nullable().optional(),
  modelName: z.string().trim().nullable().optional(),
  manufacturerId: uuidSchema.nullable().optional(),
  installDate: z.string().datetime().nullable().optional(),
  endOfLifeDate: z.string().datetime().nullable().optional(),
  condition: equipmentConditionSchema.optional(),
  capitalCost: z.coerce.number().min(0).nullable().optional(),
  coordinates: z.string().nullable().optional(),
  mappedinLocationId: z.string().nullable().optional(),
  levelId: z.string().nullable().optional(),
  departmentIds: z.array(uuidSchema).optional(),
});

export const updateEquipmentConditionRequestSchema = z.object({
  condition: equipmentConditionSchema,
  notes: z.string().trim().optional(),
});

export const createEquipmentTypeRequestSchema = z.object({
  name: z.string().min(1).trim(),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  svgIcon: z.array(uploadedAssetFileSchema).optional(),
});

export const updateEquipmentTypeRequestSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  svgIcon: z.array(uploadedAssetFileSchema).optional(),
});

export const createManufacturerRequestSchema = z.object({
  name: z.string().min(1).trim(),
  logo: z.string().optional(),
  logoFile: z.array(uploadedAssetFileSchema).optional(),
});

export const updateManufacturerRequestSchema = z.object({
  name: z.string().trim().min(1).optional(),
  logo: z.string().optional(),
  logoFile: z.array(uploadedAssetFileSchema).optional(),
});

export type EquipmentCondition = z.infer<typeof equipmentConditionSchema>;
export type EquipmentLogAction = z.infer<typeof equipmentLogActionSchema>;
export type EquipmentListQuery = z.infer<typeof equipmentListQuerySchema>;
export type EquipmentListByDepartmentQuery = z.infer<
  typeof equipmentListByDepartmentQuerySchema
>;
export type EquipmentTypeListQuery = z.infer<
  typeof equipmentTypeListQuerySchema
>;
export type ManufacturerListQuery = z.infer<typeof manufacturerListQuerySchema>;
export type CreateEquipmentRequest = z.infer<
  typeof createEquipmentRequestSchema
>;
export type UpdateEquipmentRequest = z.infer<
  typeof updateEquipmentRequestSchema
>;
export type UpdateEquipmentConditionRequest = z.infer<
  typeof updateEquipmentConditionRequestSchema
>;
export type CreateEquipmentTypeRequest = z.infer<
  typeof createEquipmentTypeRequestSchema
>;
export type UpdateEquipmentTypeRequest = z.infer<
  typeof updateEquipmentTypeRequestSchema
>;
export type CreateManufacturerRequest = z.infer<
  typeof createManufacturerRequestSchema
>;
export type UpdateManufacturerRequest = z.infer<
  typeof updateManufacturerRequestSchema
>;

export interface ConditionCounts {
  excellent: number;
  good: number;
  poor: number;
  outOfService: number;
  total: number;
}
