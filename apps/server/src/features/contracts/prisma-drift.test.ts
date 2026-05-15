import {
  creationPlatformValues,
  internalCreationPlatformValues,
} from "@pin/contracts/common/values";
import {
  equipmentConditionValues,
  equipmentLogActionValues,
} from "@pin/contracts/equipment/values";
import {
  incidentLogActionValues,
  incidentReportPersonRoleValues,
  incidentStatusValues,
  incidentTypeValues,
} from "@pin/contracts/incidents/values";
import {
  activePinStatusFilterValues,
  pinStatusValues,
  recurrenceFrequencyValues,
} from "@pin/contracts/pins/values";
import {
  projectLogActionValues,
  projectStatusValues,
} from "@pin/contracts/projects/values";
import { roleScopeValues } from "@pin/contracts/roles/values";
import {
  CreationPlatform,
  EquipmentAction,
  EquipmentCondition,
  IncidentLogAction,
  IncidentReportPersonRole,
  IncidentStatus,
  IncidentType,
  PinStatus,
  ProjectAction,
  ProjectStatus,
  RecurrenceFrequency,
  RoleScope,
} from "@pin/database/generated/enums";
import { describe, expect, it } from "vitest";

const sorted = (values: readonly string[]) => [...values].sort();
const enumValues = (enumLike: Record<string, string>) =>
  sorted(Object.values(enumLike));

const expectSameValues = (
  contractValues: readonly string[],
  prismaEnum: Record<string, string>,
) => {
  expect(sorted(contractValues)).toEqual(enumValues(prismaEnum));
};

const expectSubsetValues = (
  contractValues: readonly string[],
  prismaEnum: Record<string, string>,
) => {
  const prismaValues = new Set(enumValues(prismaEnum));

  expect(contractValues.filter((value) => !prismaValues.has(value))).toEqual(
    [],
  );
};

describe("contract enum drift", () => {
  it("keeps pin contract enums aligned with Prisma", () => {
    expectSameValues(pinStatusValues, PinStatus);
    expectSameValues(recurrenceFrequencyValues, RecurrenceFrequency);
    expectSameValues(creationPlatformValues, CreationPlatform);
    expectSubsetValues(activePinStatusFilterValues, PinStatus);
    expectSubsetValues(internalCreationPlatformValues, CreationPlatform);
  });

  it("keeps incident contract enums aligned with Prisma", () => {
    expectSameValues(incidentTypeValues, IncidentType);
    expectSameValues(incidentStatusValues, IncidentStatus);
    expectSameValues(incidentReportPersonRoleValues, IncidentReportPersonRole);
    expectSameValues(incidentLogActionValues, IncidentLogAction);
  });

  it("keeps asset contract enums aligned with Prisma", () => {
    expectSameValues(equipmentConditionValues, EquipmentCondition);
    expectSameValues(equipmentLogActionValues, EquipmentAction);
  });

  it("keeps project and role contract enums aligned with Prisma", () => {
    expectSameValues(projectStatusValues, ProjectStatus);
    expectSameValues(projectLogActionValues, ProjectAction);
    expectSameValues(roleScopeValues, RoleScope);
  });
});
