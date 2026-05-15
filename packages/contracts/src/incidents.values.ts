export const incidentTypeValues = ["SECURITY", "SAFETY", "MEDICAL"] as const;

export const incidentStatusValues = [
  "OPEN",
  "DISPATCHED",
  "ON_SCENE",
  "CLEARED",
  "CLOSED",
] as const;

export const incidentReportPersonRoleValues = [
  "REPORTER",
  "INJURED_PARTY",
  "WITNESS",
  "SUSPECT",
  "OTHER",
] as const;

export const incidentLogActionValues = [
  "CREATED",
  "STATUS_CHANGED",
  "EDITED",
  "REPORT_UPDATED",
  "REPORT_CREATED",
  "REPORT_DELETED",
  "FOLLOWERS_ADDED",
  "FOLLOWERS_REMOVED",
  "LOCATION_UPDATED",
  "EQUIPMENT_LINKED",
  "EQUIPMENT_REMOVED",
  "CONVERTED_FROM_PIN",
  "CLOSED",
  "ASSIGNEE_CHANGED",
] as const;

export type IncidentTypeValue = (typeof incidentTypeValues)[number];
export type IncidentStatusValue = (typeof incidentStatusValues)[number];
export type IncidentReportPersonRoleValue =
  (typeof incidentReportPersonRoleValues)[number];
export type IncidentLogActionValue = (typeof incidentLogActionValues)[number];
