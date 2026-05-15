import { unscopedPrisma as prisma } from "@pin/database";
import { SEED } from "./seed-constants";
import { TEST_RUN_START } from "./setup";

const SEED_USER_IDS = [
  "11111111-1111-4111-8111-111111111101",
  "11111111-1111-4111-8111-111111111102",
  "11111111-1111-4111-8111-111111111103",
  "11111111-1111-4111-8111-111111111104",
  "11111111-1111-4111-8111-111111111105",
  "11111111-1111-4111-8111-111111111106",
  "11111111-1111-4111-8111-111111111107",
  "11111111-1111-4111-8111-111111111108",
  "11111111-1111-4111-8111-111111111109",
  "11111111-1111-4111-8111-111111111110",
];

const SEED_DEPARTMENT_IDS = Array.from({ length: 20 }, (_, i) => {
  const num = (i + 1).toString().padStart(12, "0");
  return `00000000-0000-4000-8000-${num}`;
});

export async function cleanupDatabase() {
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "PinCompletion",
      "IncidentCompletion",
      "PinLogFollower",
      "IncidentLogFollower",
      "RecurrenceFollower",
      "RecurrenceMedia",
      "RecurrenceChecklistItem",
      "RecurrenceFormField",
      "_ProjectPins",
      "_ProjectMedia",
      "_ProjectFollowers",
      "ProjectLog",
      "ProjectPinCategory",
      "IncidentReportPerson",
      "CaseIdCounter",
      "UserAutoFollowLocation"
    CASCADE
  `);

  await prisma.pinLog.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.incidentLog.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.noteMention.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.note.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.notification.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.checklistItem.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.formFieldValue.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.formField.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.pin.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.pinRecurrence.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.pinGroup.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.project.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.media.deleteMany({
    where: { uploadedAt: { gte: TEST_RUN_START } },
  });
  await prisma.refreshToken.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
  await prisma.passwordResetToken.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
}

export async function cleanupTestUsers() {
  await prisma.user.deleteMany({
    where: {
      id: { notIn: SEED_USER_IDS },
      tenantId: SEED.TENANT_ID,
    },
  });
}

export async function cleanupTestEquipment() {
  await prisma.equipment.deleteMany({
    where: {
      createdAt: { gte: TEST_RUN_START },
      tenantId: SEED.TENANT_ID,
    },
  });
}

export async function cleanupTestDepartments() {
  await prisma.department.deleteMany({
    where: {
      id: { notIn: SEED_DEPARTMENT_IDS },
      tenantId: SEED.TENANT_ID,
    },
  });
}

export async function cleanupTestLocations() {
  await prisma.locations.deleteMany({
    where: {
      createdAt: { gte: TEST_RUN_START },
      tenantId: SEED.TENANT_ID,
    },
  });
}

export async function cleanupTestManufacturers() {
  await prisma.manufacturer.deleteMany({
    where: { createdAt: { gte: TEST_RUN_START } },
  });
}
