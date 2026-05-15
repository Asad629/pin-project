import { SEED } from "../helpers/seed-constants";
import { as } from "../helpers/test-users";

interface CreatePinOptions {
  title?: string;
  urgent?: boolean;
  departmentId?: string;
  reportedById?: string;
  coordinates?: string;
  levelId?: string;
  description?: string;
  isPrivate?: boolean;
  assigneeId?: string | null;
  dueDateTime?: string;
  equipmentId?: string;
}

export async function createTestPin(overrides: CreatePinOptions = {}) {
  return as("admin")
    .post("/api/v1/pins")
    .send({
      title: `Test Pin ${Date.now()}`,
      urgent: false,
      departmentId: SEED.DEPT_OPERATIONS,
      reportedById: SEED.MANAGER_ID,
      coordinates: "40.7128,-74.0060",
      levelId: SEED.DEFAULT_LEVEL_IDS[0],
      description: "Auto-generated test pin",
      isPrivate: false,
      assigneeId: null,
      dueDateTime: new Date().toISOString(),
      recurrenceConfig: {
        isRecurring: false,
        enabled: false,
        time: "12:00",
      },
      ...overrides,
    });
}

interface CreateRecurringPinOptions {
  title?: string;
  departmentId?: string;
  reportedById?: string;
  levelId?: string;
  frequency?: string;
  startDate?: string;
  timeOfDay?: string;
  timezone?: string;
  daysToComplete?: number;
  endType?: string;
}

export async function createTestRecurringPin(
  overrides: CreateRecurringPinOptions = {},
) {
  const {
    title = `Test Recurring ${Date.now()}`,
    departmentId = SEED.DEPT_OPERATIONS,
    reportedById = SEED.MANAGER_ID,
    levelId = SEED.DEFAULT_LEVEL_IDS[0],
    frequency = "DAILY",
    startDate = new Date().toISOString(),
    timeOfDay = "09:00",
    timezone = "America/New_York",
    daysToComplete = 1,
    endType = "never",
  } = overrides;

  return as("admin")
    .post("/api/v1/pins")
    .send({
      title,
      urgent: false,
      departmentId,
      reportedById,
      coordinates: "40.7128,-74.0060",
      levelId,
      description: "Auto-generated recurring test pin",
      isPrivate: false,
      assigneeId: null,
      recurrenceConfig: {
        isRecurring: true,
        enabled: true,
        frequency,
        startDate,
        time: timeOfDay,
        timezone,
        daysToComplete,
        endType,
      },
    });
}
