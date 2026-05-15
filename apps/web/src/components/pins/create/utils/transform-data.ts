import type { CreatePinFormData } from "@/lib/forms/pin";
import type { CreatePinRequest } from "@pin/contracts/pins";

function toISOString(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return null;
}

export function transformFormDataToPayload(
  formData: CreatePinFormData,
  currentUserId: string,
): CreatePinRequest {
  // Transform assignee to API format (matches mobile client logic)
  let departmentId: string;
  let assigneeId: string | null;

  if (formData.assignee!.department) {
    departmentId = formData.assignee!.department.id;
    assigneeId = null;
  } else if (formData.assignee!.user) {
    departmentId = formData.assignee!.assignedToDepartment.id;
    assigneeId = formData.assignee!.user.id;
  } else {
    throw new Error("Invalid assignee configuration");
  }

  return {
    title: formData.title,
    reportedById: currentUserId,
    urgent: formData.urgent,
    recurrenceConfig: {
      enabled: formData.recurrence.enabled,
      frequency: formData.recurrence.enabled
        ? formData.recurrence.frequency
        : undefined,
      time: formData.recurrence.time,
      day: formData.recurrence.day,
      firstOccurrenceDate: toISOString(formData.recurrence.firstOccurrenceDate),
      daysToComplete: formData.recurrence.daysToComplete,
      hourlyStartTime: formData.recurrence.hourlyStartTime,
      hourlyEndTime: formData.recurrence.hourlyEndTime,
      timezone: formData.recurrence.timezone,
      endDateTime: toISOString(formData.recurrence.endDateTime),
    },
    description: formData.description || undefined,
    coordinates: formData.location?.coordinates ?? null,
    assigneeId,
    departmentId,
    levelId: formData.location?.levelId,
    mappedinLocationId: formData.location?.mappedinLocationId || undefined,
    dueDateTime: toISOString(formData.dueDate),
    isPrivate: formData.isPrivate,
    equipmentId: formData.equipment?.id || null,
    inventoryId: formData.inventory?.id || null,
    mediaIds: formData.mediaIds.length > 0 ? formData.mediaIds : undefined,
    followerIds:
      formData.followers.length > 0
        ? formData.followers.map((f) => f.id)
        : undefined,
    tags: formData.tags.length > 0 ? formData.tags.join(",") : undefined,
    groupId: formData.group?.id || null,
    projectId: formData.projectId || null,
    checklistItems:
      formData.checklistItems.length > 0
        ? formData.checklistItems.map((item) => item.text)
        : undefined,
    creationPlatform: "WEB" as const,
  };
}
