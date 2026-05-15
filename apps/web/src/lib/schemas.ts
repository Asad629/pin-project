import { z } from "zod";

// User schemas
export const createUserSchema = z.object({
  firstName: z.string().min(1, "First name is required").trim(),
  lastName: z.string().min(1, "Last name is required").trim(),
  email: z.string().email("Please enter a valid email address").trim(),
  phone: z.string().optional(),
  roleId: z.string().uuid("Please select a role"),
  departmentIds: z.array(z.string()),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1, "First name is required").trim(),
  lastName: z.string().min(1, "Last name is required").trim(),
  email: z.string().email("Please enter a valid email address").trim(),
  phone: z.string().nullable().optional(),
  roleId: z.string().uuid("Please select a role"),
  departmentIds: z.array(z.string()),
});

// Team/Department schemas
export const createTeamSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  description: z.string().optional(),
  color: z.string().min(1, "Color is required"),
  icon: z.string().min(1, "Icon is required"),
});

export const updateTeamSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  description: z.string().optional(),
  color: z.string().min(1, "Color is required"),
  icon: z.string().min(1, "Icon is required"),
});

// Equipment Type schemas
export const createEquipmentTypeSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export const updateEquipmentTypeSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

// Manufacturer schemas
export const createManufacturerSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  logo: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

export const updateManufacturerSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  logo: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

// Type inference helpers
export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
export type CreateTeamFormData = z.infer<typeof createTeamSchema>;
export type UpdateTeamFormData = z.infer<typeof updateTeamSchema>;
export type CreateEquipmentTypeFormData = z.infer<
  typeof createEquipmentTypeSchema
>;
export type UpdateEquipmentTypeFormData = z.infer<
  typeof updateEquipmentTypeSchema
>;
export type CreateManufacturerFormData = z.infer<
  typeof createManufacturerSchema
>;
export type UpdateManufacturerFormData = z.infer<
  typeof updateManufacturerSchema
>;

export const createPinSchema = z
  .object({
    title: z.string().min(1, "Title is required").trim(),
    assignee: z
      .object({
        user: z.any().optional(),
        department: z.any().optional(),
        assignedToDepartment: z.any(),
      })
      .nullable()
      .refine((val) => val !== null, {
        message: "Assignee is required",
      }),
    location: z
      .object({
        coordinates: z.string(),
        levelId: z.string(),
        mappedinLocationId: z.string().nullable(),
        name: z.string().optional(),
      })
      .nullable(),
    description: z.string(),
    urgent: z.boolean(),
    isPrivate: z.boolean(),
    dueDate: z.date().nullable(),
    equipment: z.any().nullable(),
    inventory: z.any().nullable(),
    checklistItems: z.array(
      z.object({
        id: z.string(),
        text: z.string().min(1, "Checklist item cannot be empty"),
        position: z.number(),
      }),
    ),
    tags: z.array(z.string()),
    followers: z.array(z.any()),
    group: z.any().nullable(),
    projectId: z.string().nullable().optional(),
    recurrence: z.object({
      enabled: z.boolean(),
      frequency: z.enum([
        "HOURLY",
        "DAILY",
        "WEEKLY",
        "BIWEEKLY",
        "MONTHLY",
        "EVERY_3_MONTHS",
        "EVERY_6_MONTHS",
        "YEARLY",
      ]),
      time: z.string(),
      day: z.string().optional(),
      firstOccurrenceDate: z.date().nullable().optional(),
      daysToComplete: z.number().int().min(0).max(365).optional(),
      hourlyStartTime: z.string().optional(),
      hourlyEndTime: z.string().optional(),
      timezone: z.string(),
      endDateTime: z.date().nullable().optional(),
    }),
    mediaIds: z.array(z.string()),
  })
  .refine(
    (data) => {
      if (data.recurrence.enabled && !data.dueDate) {
        return false;
      }
      return true;
    },
    {
      message: "Due date is required for recurring pins",
      path: ["dueDate"],
    },
  )
  .refine(
    (data) => {
      if (
        data.recurrence.enabled &&
        data.recurrence.frequency === "HOURLY" &&
        (!data.recurrence.hourlyStartTime || !data.recurrence.hourlyEndTime)
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Start and end times are required for hourly recurring pins",
      path: ["recurrence", "hourlyStartTime"],
    },
  )
  .refine(
    (data) => {
      if (
        data.recurrence.enabled &&
        data.recurrence.frequency === "HOURLY" &&
        data.recurrence.hourlyStartTime === data.recurrence.hourlyEndTime
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Start time must be different from end time",
      path: ["recurrence", "hourlyStartTime"],
    },
  )
  .refine(
    (data) => {
      if (data.recurrence.enabled && !data.recurrence.firstOccurrenceDate) {
        return false;
      }
      return true;
    },
    {
      message: "First occurrence date is required for recurring pins",
      path: ["recurrence", "firstOccurrenceDate"],
    },
  );

export type CreatePinFormData = z.infer<typeof createPinSchema>;

export const createProjectSchema = z.object({
  title: z.string().min(1, "Title is required").trim(),
  description: z.string().optional(),
  targetDate: z.string().nullable().optional(),
  followerIds: z.array(z.string().uuid()).optional(),
  categories: z
    .array(
      z.object({
        name: z.string().min(1).trim(),
        color: z.string(),
      }),
    )
    .optional(),
});

export const updateProjectSchema = z.object({
  title: z.string().min(1, "Title is required").trim(),
  description: z.string().optional(),
  targetDate: z.string().nullable().optional(),
  status: z.enum(["ACTIVE", "COMPLETED"]).optional(),
});

export type CreateProjectFormData = z.infer<typeof createProjectSchema>;
export type UpdateProjectFormData = z.infer<typeof updateProjectSchema>;

// Equipment schemas
export const createEquipmentSchema = z
  .object({
    name: z.string().min(1, "Equipment name is required").trim(),
    equipmentTypeId: z.string().uuid("Please select an equipment type"),
    coordinates: z.string(), // Set when location is selected
    levelId: z.string(), // Set when location is selected
    serialNumber: z.string().trim().optional(),
    modelName: z.string().trim().optional(),
    manufacturerId: z.string().uuid().optional(),
    departmentId: z.string().uuid().optional(),
    installDate: z.date().optional(),
    endOfLifeDate: z.date().optional(),
    condition: z.enum(["EXCELLENT", "GOOD", "POOR", "OUT_OF_SERVICE"]),
    mediaIds: z.array(z.string().uuid()),
    mappedinLocationId: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.installDate && data.endOfLifeDate) {
        return data.endOfLifeDate > data.installDate;
      }
      return true;
    },
    {
      message: "End of life date must be after install date",
      path: ["endOfLifeDate"],
    },
  );

export type CreateEquipmentFormData = z.infer<typeof createEquipmentSchema>;

// Inventory Category schemas
export const createInventoryCategorySchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
});

export const updateInventoryCategorySchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
});

// Supplier schemas
export const createSupplierSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  logo: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

export const updateSupplierSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  logo: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

export type CreateInventoryCategoryFormData = z.infer<
  typeof createInventoryCategorySchema
>;
export type UpdateInventoryCategoryFormData = z.infer<
  typeof updateInventoryCategorySchema
>;
export type CreateSupplierFormData = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierFormData = z.infer<typeof updateSupplierSchema>;
