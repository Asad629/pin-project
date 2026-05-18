import type { CreationPlatform, PaginatedResponse } from "./common.js";
import type {
  ConditionCounts,
  EquipmentCondition,
  EquipmentListQuery,
  EquipmentLogAction,
} from "./equipment.js";
import type {
  IncidentListQuery,
  IncidentReportPersonRole,
  IncidentStatus,
  IncidentType,
} from "./incidents.js";
import type { InventoryListQuery, InventoryStockStatus } from "./inventory.js";
import type {
  OwnershipCounts,
  PinListQuery,
  PinStatus,
  RecurrenceFrequency,
} from "./pins.js";
import type { ProjectLogAction, ProjectStatus } from "./projects.js";
import type {
  PermissionAction,
  RoleDefaultOwnership,
  RoleScope,
} from "./roles.js";

export const incidentSubcategoriesByType = {
  MEDICAL: ["Injury", "Illness"],
  SAFETY: [
    "Harassment",
    "Domestic violence",
    "Suspicious person",
    "Suspicious vehicle",
    "Suspicious package",
    "Trespassing",
    "Noise complaint",
    "Welfare check",
    "Accident",
    "Other",
  ],
  SECURITY: [
    "Shoplifting",
    "Fraud",
    "Theft",
    "Break & enter",
    "Mischief",
    "Robbery",
    "Damage to property",
    "Other",
  ],
} satisfies Record<IncidentType, string[]>;

export function getSubcategoriesForType(type: IncidentType): string[] {
  return incidentSubcategoriesByType[type] ?? [];
}

export interface PaginatedSearchParams {
  query: string;
  limit?: number;
  offset?: number;
}

export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

export interface UserRole {
  id: string;
  name: string;
  description?: string;
  scope: RoleScope;
  defaultOwnership: RoleDefaultOwnership;
  permissions: PermissionAction[];
  isLocked: boolean;
  notifyDepartmentPins: boolean;
  userCount?: number;
}

export interface MapConfig {
  mapId: string;
  key: string;
  secret: string;
  defaultBearing?: number;
  defaultZoom?: number;
  defaultPitch?: number;
  minZoom?: number;
}

export interface TenantLevel {
  id: string;
  tenantId: string;
  mappedinId: string;
  name: string;
  shortName?: string | null;
  sortOrder: number;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tenant {
  id: string;
  code: string;
  publicSubmissionId: string;
  name: string;
  logoUrl?: string | null;
  mapConfig?: MapConfig;
  mappedInMapId?: string;
  mappedInClientId?: string;
  active: boolean;
  plan: string;
  timezone?: string;
  showDispatchCallOption?: boolean;
  dispatchPhoneNumber?: string | null;
  levels?: TenantLevel[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Department {
  id: string;
  createdAt: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  image?: string;
  tenantId?: string;
  users?: User[];
  pinsCount?: number;
  equipmentCount?: number;
}

export interface User {
  id: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  profilePicture?: string;
  doNotDisturb: boolean;
  dndScheduleEnabled?: boolean;
  dndScheduleStart?: string | null;
  dndScheduleEnd?: string | null;
  dndScheduleDays?: number[];
  departments: Department[];
  deletedAt?: string;
  createdPinsCount?: number;
  assignedPinsCount?: number;
  mediaCount?: number;
}

export interface LocationAutoFollowUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePicture: string | null;
}

export interface Media {
  id?: string;
  projectId?: string;
  url: string;
  key?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  uploadedBy?: User;
  uploadedAt?: string;
  status?: "uploading" | "uploaded" | "error";
  progress?: number;
  role?: "Owner" | "Viewer";
  visibility?: string;
}

export interface PinCompletion {
  id: string;
  pinId: string;
  completedById: string;
  completedAt: string;
  totalTimeMinutes?: number;
  noteContent?: string;
  media: Media[];
  completedBy: User;
}

export interface IncidentCompletion {
  id: string;
  incidentId: string;
  completedById: string;
  completedAt: string;
  noteContent?: string;
  media: Media[];
  completedBy: User;
}

export interface ChecklistItem {
  id: string;
  pinId: string;
  text: string;
  position: number;
  done: boolean;
  createdAt: string;
  updatedAt: string;
  modifiedBy?: string;
  modifier?: User;
}

export interface FormFieldValue {
  id: string;
  formFieldId: string;
  value: string;
  filledById: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormField {
  id: string;
  pinId: string;
  name: string;
  position: number;
  required: boolean;
  createdAt: string;
  updatedAt: string;
  modifiedBy?: string;
  modifier?: User;
  value?: FormFieldValue;
}

export interface Pin {
  id: string;
  restricted?: boolean;
  createdAt: string;
  urgent: boolean;
  title: string;
  coordinates: string;
  description?: string;
  reportedById: string | null;
  departmentId: string;
  location?: LocationData;
  levelId?: string;
  dueDateTime?: string;
  isPrivate: boolean;
  reminder?: string;
  media: Media[];
  assigneeId?: string;
  lastReminderSent?: string;
  status: PinStatus;
  completion?: PinCompletion;
  reportedBy: User | null;
  department: Department;
  followers: User[];
  assignee?: User | null;
  equipment?: Equipment;
  inventory?: Inventory;
  checklistItems?: ChecklistItem[];
  formFields?: FormField[];
  recurrenceId?: string | null;
  scheduleId?: string | null;
  sbChannelUrl?: string;
  recurrence?: PinRecurrenceData | null;
  recurrenceTemplate?: PinRecurrenceData | null;
  tags?: string;
  pinGroup?: { id: string; title: string } | null;
  caseId?: string | null;
  convertedFromPinAt?: string | null;
  convertedToIncident?: {
    id: string;
    caseId: string;
    status: IncidentStatus;
  } | null;
  source?: string;
  triggerReason?: string;
  aiAssisted?: boolean;
  aiModel?: string | null;
  projects?: Project[];
  projectIds?: string[];
  projectCategories?: ProjectCategory[];
  creationPlatform?: CreationPlatform;
  externalReporterEmail?: string | null;
  externalReporterName?: string | null;
}

export interface PinWithSeriesCount extends Pin {
  seriesInstanceCount?: number;
}

export interface IncidentReportPerson {
  id: string;
  incidentReportId: string;
  role: IncidentReportPersonRole;
  name: string;
  phone?: string | null;
  email?: string | null;
  otherInformation?: string | null;
}

export interface IncidentReport {
  id: string;
  incidentId: string;
  reportNumber: number;
  incidentDetails?: string | null;
  timeOfIncident?: string | null;
  cctvFootageBookmarked: boolean;
  partiesNotified?: string | null;
  lawEnforcementNeeded: boolean;
  trespassNoticeIssued: boolean;
  vehicleDescription?: string | null;
  vehicleState?: string | null;
  vehiclePlateNumber?: string | null;
  propertyDamageItems?: string | null;
  propertyDamageValue?: string | null;
  transportedToHospital: boolean;
  signedRMA: boolean;
  officerName?: string | null;
  officerBadgeNumber?: string | null;
  persons: IncidentReportPerson[];
  createdById: string;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: UserReference;
  updatedBy: UserReference | null;
}

export interface Incident {
  id: string;
  createdAt: string;
  deletedAt?: string;
  title: string;
  description?: string;
  coordinates?: string;
  locationId?: string;
  levelId?: string;
  reportedById: string | null;
  status: IncidentStatus;
  caseId: string;
  incidentType: IncidentType;
  incidentSubcategory?: string;
  timeOfCall?: string;
  dispatched?: string;
  onScene?: string;
  cleared?: string;
  equipmentId?: string;
  convertedFromPinId?: string;
  convertedFromPin?: Pin | null;
  location?: LocationData;
  reportedBy: User | null;
  assigneeId?: string | null;
  assignee?: User | null;
  followers: User[];
  media: Media[];
  equipment?: Equipment;
  completion?: IncidentCompletion;
  reports?: IncidentReport[];
  _count?: { reports: number };
  source?: string;
  triggerReason?: string;
}

export interface NoteMention {
  id: string;
  noteId: string;
  mentionedUserId: string;
  createdAt: string;
  mentionedUser: User;
}

export interface Note {
  id: string;
  createdAt: string;
  userId: string;
  content: string;
  deleted: boolean;
  media: Media[];
  user: User;
  mentions?: NoteMention[];
}

export interface BaseRecurrenceSettings {
  time: string;
  firstOccurrenceDate?: string | null;
  daysToComplete?: number;
  hourlyStartTime?: string;
  hourlyEndTime?: string;
  endDateTime: string | null;
  timezone: string;
}

export interface PinRecurrenceData {
  id: string;
  basePinId?: string;
  frequency: RecurrenceFrequency;
  dayOfWeek?: string | null;
  timeOfDay: string;
  startDateTime: string;
  endDateTime?: string | null;
  nextOccurrence: string;
  timezone: string;
  title?: string;
  description?: string | null;
  departmentId?: string;
  assigneeId?: string | null;
  reportedById?: string | null;
  urgent?: boolean;
  isPrivate?: boolean;
  coordinates?: string | null;
  levelId?: string | null;
  locationId?: string | null;
  mappedinLocationId?: string | null;
  equipmentId?: string | null;
  active: boolean;
  pausedAt?: string | null;
  pausedById?: string | null;
  occurrences?: Pin[];
  daysToComplete?: number;
  hourlyStartTime?: string | null;
  hourlyEndTime?: string | null;
  pinGroupId?: string | null;
}

export interface RecurringSeries {
  id: string;
  basePinId: string;
  frequency: RecurrenceFrequency;
  dayOfWeek?: string | null;
  timeOfDay: string;
  startDateTime: string;
  endDateTime?: string | null;
  nextOccurrence: string;
  title: string;
  description?: string | null;
  departmentId?: string;
  assigneeId?: string | null;
  reportedById?: string | null;
  urgent?: boolean;
  isPrivate?: boolean;
  coordinates?: string | null;
  levelId?: string | null;
  locationId?: string | null;
  mappedinLocationId?: string | null;
  equipmentId?: string | null;
  equipment?: { id: string; name: string } | null;
  active: boolean;
  pausedAt?: string | null;
  daysToComplete?: number;
  hourlyStartTime?: string | null;
  hourlyEndTime?: string | null;
  pinGroupId?: string | null;
  timezone?: string;
  occurrenceCount?: number;
  referencePinId?: string;
  instanceCounts?: {
    active: number;
    overdue: number;
    completed: number;
    cancelled: number;
    scheduled?: number;
    total?: number;
  };
  createdAt?: string;
  latestInstance?: Pin | null;
  assignee?: User | null;
  department?: Department | null;
  createdBy?: User | null;
  location?: { id: string; name: string } | null;
  pinGroup?: { id: string; title: string } | null;
  followers?: Array<{ user: User }>;
  checklistItems?: Array<{ text: string; position: number }>;
  formFields?: Array<{ name: string; position: number; required: boolean }>;
  aiAssisted?: boolean;
  aiModel?: string | null;
}

export interface SeriesListResponse {
  data: RecurringSeries[];
  meta: { totalCount: number };
}

export interface TimelineEntry {
  id?: string;
  recurrenceId: string;
  title: string;
  date: string;
  dueDate: string;
  frequency: RecurrenceFrequency;
  locationId?: string | null;
  departmentId?: string | null;
  assigneeId?: string | null;
  assignee?: UserReference | null;
  department?: Pick<Department, "id" | "name" | "color" | "icon"> | null;
  pinId?: string;
  isProjection?: boolean;
}

export interface TimelineResponse {
  data: TimelineEntry[];
  meta: { totalCount: number };
}

export interface SeriesInstancesResponse {
  recurrence: PinRecurrenceData;
  basePin?: Pin;
  occurrences: Pin[];
  projections?: Array<{ date: string; dueDate: string }>;
  counts: {
    active: number;
    overdue: number;
    completed: number;
    cancelled: number;
  };
  hasMore?: boolean;
}

export interface SeriesListFilters {
  status?: "active" | "paused" | "ended";
  frequency?: RecurrenceFrequency;
  departmentId?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface SeriesTimelineFilters {
  frequency?: RecurrenceFrequency;
  departmentId?: string;
}

export type PinLogAction =
  | "CREATED"
  | "ASSIGNED"
  | "REASSIGNED"
  | "UNASSIGNED"
  | "STATUS_CHANGED"
  | "EDITED"
  | "DEPARTMENT_UPDATED"
  | "FOLLOWERS_ADDED"
  | "FOLLOWERS_REMOVED"
  | "STARTED_FOLLOWING"
  | "STOPPED_FOLLOWING"
  | "DUE_DATE_UPDATED"
  | "LOCATION_UPDATED"
  | "EQUIPMENT_LINKED"
  | "EQUIPMENT_REMOVED"
  | "CHECKLIST_ITEM_ADDED"
  | "CHECKLIST_ITEM_UPDATED"
  | "CHECKLIST_ITEM_REMOVED"
  | "URGENT_ENABLED"
  | "URGENT_DISABLED"
  | "INSTANCE_CANCELLED"
  | "SERIES_ENDED"
  | "SERIES_PAUSED"
  | "SERIES_RESUMED"
  | "SCHEDULE_UPDATED"
  | "FORM_FIELD_ADDED"
  | "FORM_FIELD_UPDATED"
  | "FORM_FIELD_DELETED"
  | "FORM_COMPLETED"
  | "FORM_EDITED"
  | "COMPLETION_DETAILS"
  | "CONVERTED_TO_INCIDENT"
  | "INCIDENT_REPORT_UPDATED";

export interface UserReference {
  id: string;
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
  departments?: Array<Department | { department: Department }>;
}

export interface LocationReference {
  id: string;
  name: string;
}

export interface EquipmentReference {
  id: string;
  name: string;
}

export interface PinLogFollower {
  id: string;
  pinLogId: string;
  userId: string;
  user: UserReference;
}

export interface PinLog {
  id: string;
  createdAt: string;
  pinId: string;
  action: PinLogAction;
  performedById: string | null;
  performedBy: UserReference | null;
  isSystemAction: boolean;
  assigneeIdAtTime?: string | null;
  assignee?: UserReference | null;
  oldStatus?: PinStatus | null;
  newStatus?: PinStatus | null;
  oldAssigneeId?: string | null;
  newAssigneeId?: string | null;
  oldAssignee?: UserReference | null;
  newAssignee?: UserReference | null;
  oldDepartmentId?: string | null;
  newDepartmentId?: string | null;
  oldDepartment?: Department | null;
  newDepartment?: Department | null;
  oldTitle?: string | null;
  newTitle?: string | null;
  oldDescription?: string | null;
  newDescription?: string | null;
  oldDueDateTime?: string | null;
  newDueDateTime?: string | null;
  oldLocationId?: string | null;
  newLocationId?: string | null;
  oldLocation?: LocationReference | null;
  newLocation?: LocationReference | null;
  oldEquipmentId?: string | null;
  newEquipmentId?: string | null;
  oldEquipment?: EquipmentReference | null;
  newEquipment?: EquipmentReference | null;
  followers?: PinLogFollower[];
  checklistItemId?: string | null;
  checklistItemText?: string | null;
  checklistItemDone?: boolean | null;
  metadata?: any;
}

export type PinLogsResponse = PaginatedResponse<PinLog>;

export type IncidentLogAction =
  | "CREATED"
  | "STATUS_CHANGED"
  | "EDITED"
  | "REPORT_UPDATED"
  | "REPORT_CREATED"
  | "REPORT_DELETED"
  | "FOLLOWERS_ADDED"
  | "FOLLOWERS_REMOVED"
  | "LOCATION_UPDATED"
  | "EQUIPMENT_LINKED"
  | "EQUIPMENT_REMOVED"
  | "CONVERTED_FROM_PIN"
  | "CLOSED";

export interface IncidentLog {
  id: string;
  createdAt: string;
  incidentId: string;
  action: IncidentLogAction;
  performedById: string | null;
  performedBy: UserReference | null;
  isSystemAction: boolean;
  oldStatus?: IncidentStatus | null;
  newStatus?: IncidentStatus | null;
  oldTitle?: string | null;
  newTitle?: string | null;
  oldDescription?: string | null;
  newDescription?: string | null;
  oldLocationId?: string | null;
  newLocationId?: string | null;
  oldLocation?: LocationReference | null;
  newLocation?: LocationReference | null;
  followers?: Array<{ id?: string; user: UserReference }>;
  metadata?: any;
}

export type IncidentLogsResponse = PaginatedResponse<IncidentLog>;

export type NotificationType =
  | "PIN_ASSIGNED"
  | "PIN_ASSIGNED_TO_INDIVIDUAL"
  | "PIN_ASSIGNED_TO_DEPARTMENT"
  | "PIN_UNASSIGNED"
  | "PIN_REASSIGNED_TO_INDIVIDUAL"
  | "PIN_REASSIGNED_TO_DEPARTMENT"
  | "PIN_REASSIGNED_FOR_FOLLOWERS"
  | "PIN_REASSIGNED_FOLLOWERS"
  | "PIN_RESOLVED"
  | "PIN_STATUS_CHANGED"
  | "PIN_OVERDUE"
  | "FOLLOWER_ADDED"
  | "PIN_CREATED_AT_FOLLOWED_LOCATION"
  | "RECURRING_PIN_CREATED"
  | "INCIDENT_CREATED"
  | "INCIDENT_STATUS_CHANGED"
  | "INCIDENT_CLEARED"
  | "INCIDENT_CLOSED"
  | "INCIDENT_REPORT_ADDED"
  | "INCIDENT_ASSIGNED"
  | "INCIDENT_UNASSIGNED";

export interface NotificationData {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, any> | null;
  isRead: boolean;
  readAt: string | null;
  pinId?: string | null;
  incidentId?: string | null;
  actionByUserId?: string | null;
  isSystemAction: boolean;
  pin: Pin | null;
  incident: Incident | null;
  actionByUser: User | null;
  createdAt: string;
}

export interface Notification extends NotificationData {
  updatedAt?: string;
}

export type NotificationsResponse = PaginatedResponse<
  Notification,
  { unreadCount: number }
>;

export interface UnreadCountResponse {
  data: { unreadCount: number };
}

export interface MarkAllReadResponse {
  data: { markedCount: number };
}

export interface ClearAllResponse {
  data: { deletedCount: number };
}

export type LocationPinsResponse = PaginatedResponse<PinWithSeriesCount>;

export type LocationEquipmentResponse = PaginatedResponse<Equipment>;

export type EquipmentPinsResponse = PaginatedResponse<PinWithSeriesCount>;

export type PinFilters = Omit<PinListQuery, "limit" | "offset">;

export interface PaginatedPinFilters extends PinFilters {
  limit?: number;
  offset?: number;
}

export interface PinPreviewItem {
  id: string;
  title: string;
  createdAt: string;
}

export interface PinGroupListItem {
  id: string;
  title: string;
  description?: string;
  itemType: "group";
  pinCount?: number;
  createdAt: string;
  createdBy?: User;
  pinIds?: string[];
  previewPins?: PinPreviewItem[];
}

export interface PinListItem extends Pin {
  itemType: "pin";
  seriesInstanceCount?: number;
}

export type FeedItem = PinListItem | PinGroupListItem;

export type PinListResponse = PaginatedResponse<
  FeedItem,
  {
    feedCount?: number;
    pinCount?: number;
    groupCount?: number;
    counts: OwnershipCounts;
  }
>;

export type MapPinListResponse = PaginatedResponse<
  Pin,
  { counts: OwnershipCounts }
>;

export interface EquipmentType {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  tenantId?: string;
  equipmentCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type EquipmentTypeListResponse = PaginatedResponse<EquipmentType>;

export interface Manufacturer {
  id: string;
  name: string;
  logo?: string;
  tenantId?: string;
  equipmentCount?: number;
}

export type ManufacturerListResponse = PaginatedResponse<Manufacturer>;

export interface EmergencyContact {
  id: string;
  name?: string;
  title?: string;
  phone?: string;
  email?: string;
}

export interface LocationData {
  id: string;
  mappedinLocationId: string;
  name: string;
  building?: string;
  levelIds: string[];
  tags?: string[];
  media?: Media[];
  emergencyContacts: EmergencyContact[];
  createdAt: string;
  updatedAt: string;
  tenantId?: string;
  pinsCount?: number;
  equipmentCount?: number;
}

export interface Location extends LocationData {
  tags: string[];
}

export interface UserAutoFollowLocation {
  id: string;
  name: string;
  building: string | null;
  levelIds: string[];
}

export interface Equipment {
  id: string;
  name: string;
  equipmentTypeId: string;
  serialNumber?: string;
  modelName?: string;
  manufacturerId?: string;
  installDate?: string;
  lastMaintenanceDate?: string;
  warrantyExpiration?: string;
  endOfLifeDate?: string;
  condition: EquipmentCondition;
  capitalCost?: number | string | null;
  media: Media[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
  tenantId?: string;
  equipmentType: EquipmentType;
  manufacturer?: Manufacturer;
  departments: Department[];
  createdBy: User;
  coordinates?: string;
  locationId?: string;
  levelId?: string;
  location?: LocationData;
  pinsCount?: number;
}

export interface NearbyEquipment extends Equipment {
  distance: number | null;
}

export type EquipmentFilters = Partial<EquipmentListQuery>;

export interface PaginatedEquipmentFilters extends EquipmentFilters {
  limit?: number;
  offset?: number;
}

export type EquipmentListResponse = PaginatedResponse<
  Equipment,
  { counts?: ConditionCounts }
> & {
  counts?: ConditionCounts;
};

export interface Inventory {
  name: string;
  category?: InventoryCategory;
  supplier?: Supplier;
  department?: Department;
  equipment?: Equipment;
  id: string;
  locationId?: string;
  coordinates?: string;
  levelId?: string;
  location?: LocationData;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  departmentId?: string;
  media: Media[];
  createdBy: User;
  pinsCount?: number;
  internalId?: string;
  physicalLocation?: string;
  quantityOnHand?: number;
  minThreshold?: number;
  maxQuantityOnHand?: number;
  unit?: string;
  costPerUnit?: number;
}

export interface NearbyInventory extends Inventory {
  distance: number | null;
}

export type InventoryFilters = Partial<Omit<InventoryListQuery, "status">> & {
  status?: InventoryStockStatus | InventoryStockStatus[];
};

export interface PaginatedInventoryFilters extends InventoryFilters {
  limit?: number;
  offset?: number;
}

export type InventoryListResponse = PaginatedResponse<Inventory>;

export interface InventoryCategory {
  id: string;
  name: string;
  inventoryCount?: number;
}

export type InventoryCategoryListResponse =
  PaginatedResponse<InventoryCategory>;

export interface Supplier {
  id: string;
  name: string;
  logo?: string;
  inventoryCount?: number;
}

export type SupplierListResponse = PaginatedResponse<Supplier>;

export type InventoryPinsResponse = PaginatedResponse<PinWithSeriesCount>;

export type InventoryLogsResponse = PaginatedResponse<InventoryLog>;

export interface InventoryLog {
  id: string;
  inventoryId?: string;
  action: string;
  quantityChange?: number;
  previousQuantity?: number;
  newQuantity?: number;
  notes?: string;
  createdById?: string;
  createdBy?: User;
  newValue?: string;
  oldValue?: string;
  updatedFieldName?: string;
  performedBy?: User;
  isSystemAction?: boolean;
  createdAt: string;
}

export type EquipmentLogsResponse = PaginatedResponse<EquipmentLog>;

export interface EquipmentLog {
  id: string;
  action: EquipmentLogAction;
  newValue?: string;
  oldValue?: string;
  updatedFieldName?: string;
  performedBy?: User;
  isSystemAction?: boolean;
  createdAt: string;
}

export interface PinGroup {
  id: string;
  title: string;
  description?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  lastActivityAt: string;
  createdBy?: User;
  pinCount?: number;
  pins?: Pin[];
  totalPinCount?: number;
}

export type PinGroupListResponse = PaginatedResponse<PinGroup>;

export interface UpdatePinGroupResponse {
  group: PinGroup;
  addedCount: number;
  removedCount: number;
  alreadyInGroup: number;
}

export type IncidentFilters = IncidentListQuery;

export type IncidentListResponse = PaginatedResponse<Incident>;

export interface IncidentSearchResponse {
  data: Incident[];
}

export interface ProjectCategory {
  id: string;
  name: string;
  color: string;
  createdAt?: string;
  updatedAt?: string;
  pins?: Pin[];
}

export interface Project {
  id: string;
  status: ProjectStatus;
  title: string;
  description?: string | null;
  targetDate?: string | null;
  progress?: number;
  pins?: Pin[];
  totalCategories?: number;
  totalCompletePins?: number;
  totalPins?: number;
  followers?: User[];
  createdBy?: User;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectLog {
  id: string;
  action: ProjectLogAction;
  isSystemAction?: boolean;
  performedBy?: User;
  updatedFieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  createdAt: string;
}

export interface ProjectsListMeta {
  totalCount: number;
  totalActive: number;
  totalCompleted: number;
}

export type ProjectsListResponse = PaginatedResponse<Project, ProjectsListMeta>;

export type ProjectPinListItem = Pin & {
  projectCategoriesIds?: string[];
};

export type ProjectMedia = Media & {
  source?: "project" | "pin";
  projectId?: string;
};

export interface ProjectPinSearchResult {
  id: string;
  title: string;
  createdAt: string;
  levelId?: string | null;
  location?: { name?: string | null } | null;
  projectCategoriesIds?: string[];
}

export type ProjectPinsResponse = PaginatedResponse<ProjectPinListItem>;

export type ProjectLogsResponse = PaginatedResponse<ProjectLog>;

export interface ProjectCategoriesResponse {
  data: ProjectCategory[];
}

export interface ProjectGroupedPinsResponse {
  data: ProjectCategory[];
}

export interface ProjectPinsSearchResponse {
  data: ProjectPinSearchResult[];
  meta: { totalCount: number };
}

export interface ProjectMediaResponse {
  data: ProjectMedia[];
}

export interface ProjectFollowersResponse {
  data: User[];
}

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  message: string;
  resource: string;
  resourceId: string | null;
  resourceName: string | null;
  data: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  occurredAt: string;
}
