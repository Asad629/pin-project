import type {
  Department,
  Equipment,
  Inventory,
  PinGroup,
  User,
} from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";

export interface CreateChecklistItem {
  id: string;
  text: string;
  position: number;
}

export interface RecurrenceConfig {
  enabled: boolean;
  frequency: RecurrenceFrequency;
  time: string;
  day?: string;
  firstOccurrenceDate?: Date | null;
  daysToComplete?: number;
  hourlyStartTime?: string;
  hourlyEndTime?: string;
  timezone: string;
  endDateTime?: Date | null;
}

export interface CreatePinFormData {
  title: string;
  assignee: {
    user?: User;
    department?: Department;
    assignedToDepartment: Department;
  } | null;
  location: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
    name?: string;
  } | null;
  description: string;
  urgent: boolean;
  isPrivate: boolean;
  dueDate: Date | null;
  equipment: Equipment | null;
  inventory: Inventory | null;
  checklistItems: CreateChecklistItem[];
  tags: string[];
  followers: User[];
  group: PinGroup | null;
  projectId?: string | null;
  recurrence: RecurrenceConfig;
  mediaIds: string[];
}
