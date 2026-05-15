export type NotificationListKeyParams = Readonly<{
  unreadOnly: boolean;
}>;

const append = <const TKey extends readonly unknown[]>(
  key: TKey,
  ...parts: readonly unknown[]
) => [...key, ...parts] as const;

const appendOptional = <const TKey extends readonly unknown[]>(
  key: TKey,
  part: unknown | undefined,
) => (part === undefined ? key : ([...key, part] as const));

export const notificationKeys = {
  all: ["notifications"] as const,
  badge: () => [...notificationKeys.all, "badge"] as const,
  list: (params: NotificationListKeyParams) =>
    [...notificationKeys.all, "list", params] as const,
  matches: (queryKey: readonly unknown[]) =>
    queryKey[0] === notificationKeys.all[0],
};

export const assetKeys = {
  svg: (url?: string | null) => ["svg", url] as const,
};

export const pinKeys = {
  lists: () => ["list-pins"] as const,
  list: (filters?: unknown) => appendOptional(pinKeys.lists(), filters),
  maps: () => ["map-pins"] as const,
  map: (filters?: unknown) => appendOptional(pinKeys.maps(), filters),
  searches: () => ["search-pins"] as const,
  search: (...parts: readonly unknown[]) =>
    append(pinKeys.searches(), ...parts),
  details: () => ["pin-details"] as const,
  detail: (pinId?: string | null) => appendOptional(pinKeys.details(), pinId),
  logs: (pinId: string, ...parts: readonly unknown[]) =>
    append(["pinLogs", pinId] as const, ...parts),
  recurringInstances: (...parts: readonly unknown[]) =>
    append(["recurring-instances"] as const, ...parts),
  groups: () => ["pin-groups"] as const,
  group: (groupId?: string | null) => appendOptional(pinKeys.groups(), groupId),
  groupList: () => ["pin-groups", "list"] as const,
  groupPaginated: (options: unknown) =>
    ["pin-groups", "paginated", options] as const,
  groupPinsInfinite: (groupId: string | null) =>
    ["pin-groups", groupId, "pins", "infinite"] as const,
  groupPins: (groupId: string | null, page: number, pageSize: number) =>
    ["pin-groups", groupId, "pins", page, pageSize] as const,
  mobile: {
    details: () => ["pinDetails"] as const,
    detail: (pinId?: string | null) =>
      appendOptional(["pinDetails"] as const, pinId),
    groups: () => ["groups"] as const,
    groupsList: (search?: string) => ["groups", search] as const,
    group: (groupId?: string | null) =>
      appendOptional(["pin-group"] as const, groupId),
  },
};

export const incidentKeys = {
  lists: () => ["list-incidents"] as const,
  list: (filters?: unknown) => appendOptional(incidentKeys.lists(), filters),
  maps: () => ["map-incidents"] as const,
  map: (filters?: unknown) => appendOptional(incidentKeys.maps(), filters),
  searches: () => ["search-incidents"] as const,
  search: (...parts: readonly unknown[]) =>
    append(incidentKeys.searches(), ...parts),
  details: () => ["incident-details"] as const,
  detail: (incidentId?: string) =>
    appendOptional(incidentKeys.details(), incidentId),
  logs: (incidentId: string, ...parts: readonly unknown[]) =>
    append(["incidentLogs", incidentId] as const, ...parts),
  mobile: {
    details: () => ["incidentDetails"] as const,
    detail: (incidentId?: string) =>
      appendOptional(["incidentDetails"] as const, incidentId),
  },
};

export const equipmentKeys = {
  all: () => ["equipment"] as const,
  byDepartment: (params: unknown) => ["equipment", params] as const,
  lists: () => ["equipment", "list"] as const,
  list: (filters?: unknown) => appendOptional(equipmentKeys.lists(), filters),
  maps: () => ["equipment", "map"] as const,
  map: (filters?: unknown) => appendOptional(equipmentKeys.maps(), filters),
  details: () => ["equipment", "details"] as const,
  detail: (equipmentId?: string) =>
    appendOptional(equipmentKeys.details(), equipmentId),
  logs: (equipmentId?: string, ...parts: readonly unknown[]) =>
    append(appendOptional(["equipmentLogs"] as const, equipmentId), ...parts),
  notes: (equipmentId?: string) =>
    appendOptional(["equipment", "notes"] as const, equipmentId),
  types: (params?: unknown) =>
    appendOptional(["equipment-types"] as const, params),
  type: (equipmentTypeId?: string) =>
    appendOptional(["equipmentType"] as const, equipmentTypeId),
  byType: (equipmentTypeId: string, page: number, pageSize: number) =>
    ["equipment", "byType", equipmentTypeId, page, pageSize] as const,
  manufacturers: (params?: unknown) =>
    appendOptional(["manufacturers"] as const, params),
  manufacturer: (manufacturerId?: string) =>
    appendOptional(["manufacturer"] as const, manufacturerId),
  byManufacturer: (manufacturerId: string, page: number, pageSize: number) =>
    ["equipment", "byManufacturer", manufacturerId, page, pageSize] as const,
  inventory: (equipmentId: string, page?: number) =>
    page === undefined
      ? (["equipment", equipmentId, "inventory"] as const)
      : (["equipment", equipmentId, "inventory", page] as const),
  pins: (
    equipmentId: string,
    completed?: boolean,
    page?: number,
    pageSize?: number,
  ) =>
    page === undefined
      ? (["equipment", equipmentId, "pins", completed] as const)
      : pageSize === undefined
        ? (["equipment", equipmentId, "pins", completed, page] as const)
        : ([
            "equipment",
            equipmentId,
            "pins",
            completed,
            page,
            pageSize,
          ] as const),
  mobile: {
    lists: () => ["equipment-list"] as const,
    list: (filters?: unknown) =>
      appendOptional(["equipment-list"] as const, filters),
    maps: () => ["equipment-map"] as const,
    map: (filters?: unknown) =>
      appendOptional(["equipment-map"] as const, filters),
    details: () => ["equipmentDetails"] as const,
    detail: (equipmentId?: string) =>
      appendOptional(["equipmentDetails"] as const, equipmentId),
    types: (params?: unknown) =>
      appendOptional(["equipmentTypes"] as const, params),
    manufacturers: (params?: unknown) =>
      appendOptional(["manufacturers"] as const, params),
    locations: () => ["equipment-locations"] as const,
    search: () => ["equipment-search"] as const,
    outOfServiceOverview: (departmentIds?: readonly string[]) =>
      ["equipment-list", "out-of-service-overview", departmentIds] as const,
    nearby: (...parts: readonly unknown[]) =>
      append(["equipment-nearby"] as const, ...parts),
  },
};

export const inventoryKeys = {
  all: () => ["inventory"] as const,
  byDepartment: (params: unknown) => ["inventory", params] as const,
  lists: () => ["inventory", "list"] as const,
  list: (filters?: unknown) => appendOptional(inventoryKeys.lists(), filters),
  maps: () => ["inventory", "map"] as const,
  map: (filters?: unknown) => appendOptional(inventoryKeys.maps(), filters),
  details: () => ["inventory", "details"] as const,
  detail: (inventoryId?: string) =>
    appendOptional(inventoryKeys.details(), inventoryId),
  logs: (inventoryId?: string, ...parts: readonly unknown[]) =>
    append(appendOptional(["inventoryLogs"] as const, inventoryId), ...parts),
  notes: (inventoryId?: string) =>
    appendOptional(["inventory", "notes"] as const, inventoryId),
  categories: (params?: unknown) =>
    appendOptional(["inventory-categories"] as const, params),
  category: (categoryId?: string) =>
    appendOptional(["inventoryCategory"] as const, categoryId),
  byCategory: (categoryId: string, page: number, pageSize: number) =>
    ["inventory", "byCategory", categoryId, page, pageSize] as const,
  suppliers: (params?: unknown) =>
    appendOptional(["suppliers"] as const, params),
  supplier: (supplierId?: string) =>
    appendOptional(["supplier"] as const, supplierId),
  bySupplier: (supplierId: string, page: number, pageSize: number) =>
    ["inventory", "bySupplier", supplierId, page, pageSize] as const,
  pins: (
    inventoryId: string,
    completed?: boolean,
    page?: number,
    pageSize?: number,
  ) =>
    page === undefined
      ? (["inventory", inventoryId, "pins", completed] as const)
      : pageSize === undefined
        ? (["inventory", inventoryId, "pins", completed, page] as const)
        : ([
            "inventory",
            inventoryId,
            "pins",
            completed,
            page,
            pageSize,
          ] as const),
  mobile: {
    lists: () => ["inventory-list"] as const,
    list: (filters?: unknown) =>
      appendOptional(["inventory-list"] as const, filters),
    maps: () => ["inventory-map"] as const,
    map: (filters?: unknown) =>
      appendOptional(["inventory-map"] as const, filters),
    details: () => ["inventoryDetails"] as const,
    detail: (inventoryId?: string) =>
      appendOptional(["inventoryDetails"] as const, inventoryId),
    categories: (params?: unknown) =>
      appendOptional(["inventoryCategories"] as const, params),
    suppliers: (params?: unknown) =>
      appendOptional(["inventorySuppliers"] as const, params),
    locations: () => ["inventory-locations"] as const,
    search: () => ["inventory-search"] as const,
    pins: (inventoryId: string) => ["inventory", inventoryId, "pins"] as const,
    nearby: (...parts: readonly unknown[]) =>
      append(["inventory-nearby"] as const, ...parts),
  },
};

export const locationKeys = {
  all: () => ["locations"] as const,
  list: (...parts: readonly unknown[]) => append(locationKeys.all(), ...parts),
  details: () => ["location-details"] as const,
  detail: (locationId?: string) =>
    appendOptional(locationKeys.details(), locationId),
  filters: () => ["locationFilterOptions"] as const,
  pins: (
    locationId: string,
    completed?: boolean,
    page?: number,
    pageSize?: number,
  ) =>
    page === undefined
      ? (["locations", locationId, "pins", completed] as const)
      : (["locations", locationId, "pins", completed, page, pageSize] as const),
  equipment: (locationId: string, page?: number, pageSize?: number) =>
    page === undefined
      ? (["locations", locationId, "equipment"] as const)
      : (["locations", locationId, "equipment", page, pageSize] as const),
  autoFollowUsers: (locationId: string) =>
    ["locations", locationId, "auto-follow-users"] as const,
  notes: (locationId?: string) =>
    appendOptional(["locations", "notes"] as const, locationId),
  mobile: {
    details: () => ["locationDetails"] as const,
    detail: (locationId?: string) =>
      appendOptional(["locationDetails"] as const, locationId),
    list: () => ["locations", "list"] as const,
    filters: () => ["locations", "filters"] as const,
  },
};

export const projectKeys = {
  all: () => ["projects"] as const,
  list: (...parts: readonly unknown[]) => append(projectKeys.all(), ...parts),
  detail: (projectId: string) => ["projects", projectId] as const,
  logs: (projectId: string, ...parts: readonly unknown[]) =>
    append(["projects", projectId, "logs"] as const, ...parts),
  categories: (projectId: string) =>
    ["projects", projectId, "categories"] as const,
  groupedPins: (projectId: string) =>
    ["projects", projectId, "grouped-pins"] as const,
  searchPins: (projectId: string, ...parts: readonly unknown[]) =>
    append(["projects", projectId, "search-pins"] as const, ...parts),
  availablePins: (projectId: string, ...parts: readonly unknown[]) =>
    append(["projects", projectId, "available-pins"] as const, ...parts),
  media: (projectId: string) => ["projects", projectId, "media"] as const,
  followers: (projectId: string) =>
    ["projects", projectId, "followers"] as const,
  followed: (limit: number) => ["projects", "followed", limit] as const,
  mobile: {
    pinsRoot: () => ["project"] as const,
    pin: (projectId: string) => ["project", projectId] as const,
    details: () => ["projectDetails"] as const,
    detail: (projectId?: string) =>
      appendOptional(["projectDetails"] as const, projectId),
    categories: (projectId?: string) =>
      appendOptional(["projectCategories"] as const, projectId),
    pins: (projectId: string) => ["project", projectId, "pins"] as const,
    pinsSearch: (projectId: string, params: unknown) =>
      ["project", projectId, "pins", params] as const,
    groupedPins: (projectId: string) =>
      ["project", { projectId }, "groupedPins"] as const,
    availablePins: (projectId: string, params?: unknown) =>
      params === undefined
        ? (["project", projectId, "available-pins"] as const)
        : (["project", projectId, "available-pins", params] as const),
    logs: (projectId: string) => ["project", { projectId }, "logs"] as const,
    media: (projectId: string) => ["projectMedia", projectId] as const,
    followers: (projectId: string) => ["projectFollowers", projectId] as const,
    followed: (limit: number) => ["projects", "followed", limit] as const,
  },
};

export const seriesKeys = {
  lists: () => ["series-list"] as const,
  list: (filters?: unknown) => appendOptional(seriesKeys.lists(), filters),
  searches: () => ["series-search"] as const,
  search: (...parts: readonly unknown[]) =>
    append(seriesKeys.searches(), ...parts),
  timelines: () => ["series-timeline"] as const,
  timeline: (...parts: readonly unknown[]) =>
    append(seriesKeys.timelines(), ...parts),
  details: () => ["series-details"] as const,
  detail: (seriesId?: string) => appendOptional(seriesKeys.details(), seriesId),
  instances: (...parts: readonly unknown[]) =>
    append(["recurring-instances"] as const, ...parts),
  mobile: {
    lists: () => ["recurringSeries"] as const,
    list: (...parts: readonly unknown[]) =>
      append(["recurringSeries"] as const, ...parts),
    timelines: () => ["recurringTimeline"] as const,
    timeline: (...parts: readonly unknown[]) =>
      append(["recurringTimeline"] as const, ...parts),
    details: () => ["seriesDetails"] as const,
    detail: (seriesId?: string) =>
      appendOptional(["seriesDetails"] as const, seriesId),
    instances: (...parts: readonly unknown[]) =>
      append(["series-instances"] as const, ...parts),
  },
};

export const userKeys = {
  all: () => ["users"] as const,
  list: (params?: unknown) => appendOptional(userKeys.all(), params ?? "all"),
  detail: (userId: string) => ["users", userId] as const,
  search: (query?: string | null) => ["users", "search", query] as const,
  pins: (
    userId: string,
    type: "assigned" | "created",
    page: number,
    pageSize: number,
  ) => ["users", userId, "pins", type, page, pageSize] as const,
  media: (userId: string) => ["users", userId, "media"] as const,
  autoFollowLocations: (userId: string) =>
    ["users", userId, "auto-follow-locations"] as const,
  mobile: {
    details: () => ["getUser"] as const,
    detail: (userId?: string) => appendOptional(["getUser"] as const, userId),
    autoFollowLocations: (userId?: string) =>
      appendOptional(["userAutoFollowLocations"] as const, userId),
  },
};

export const roleKeys = {
  all: () => ["roles"] as const,
};

export const departmentKeys = {
  all: () => ["departments"] as const,
  list: (params?: unknown) =>
    appendOptional(["departments", "list"] as const, params),
  detail: (departmentId?: string) =>
    appendOptional(["departments"] as const, departmentId),
  pins: (departmentId: string, page: number, pageSize: number) =>
    ["departments", departmentId, "pins", page, pageSize] as const,
  equipment: (departmentId: string, page: number, pageSize: number) =>
    ["departments", departmentId, "equipment", page, pageSize] as const,
};

export const settingsKeys = {
  tenant: () => ["tenant-settings"] as const,
  emailSubscription: () => ["settings", "email-subscription"] as const,
  auditLogs: (...parts: readonly unknown[]) =>
    append(["audit-logs"] as const, ...parts),
};

export const globalSearchKeys = {
  all: () => ["global-search"] as const,
  query: (query: string, limit: number) =>
    ["global-search", query, limit] as const,
};

export const tenantManagementKeys = {
  organizations: () => ["tenant-management", "organizations"] as const,
  organization: (tenantId?: string | null) =>
    appendOptional(
      ["tenant-management", "organizations", "detail"] as const,
      tenantId,
    ),
  auditLogs: () => ["tenant-management", "audit-logs"] as const,
};

export const analyticsKeys = {
  all: (...parts: readonly unknown[]) =>
    append(["analytics"] as const, ...parts),
  equipment: (...parts: readonly unknown[]) =>
    append(["analytics-equipment"] as const, ...parts),
  inventory: (...parts: readonly unknown[]) =>
    append(["analytics-inventory"] as const, ...parts),
  dailySummary: (...parts: readonly unknown[]) =>
    append(["daily-summary"] as const, ...parts),
};
