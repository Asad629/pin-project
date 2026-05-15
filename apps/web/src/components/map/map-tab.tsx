"use client";

import { EquipmentFilters } from "@/components/equipment/equipment-filters";
import { useMapEquipment } from "@/components/equipment/hooks/use-equipment";
import { useMapIncidents } from "@/components/incidents/hooks/use-incidents";
import { IncidentFilterBar } from "@/components/incidents/incident-filters";
import { useMapInventory } from "@/components/inventory/hooks/use-inventory";
import { InventoryFilters as InventoryFilterBar } from "@/components/inventory/inventory-filters";
import { useMapPins } from "@/components/map/hooks/use-map-pins";
import { PinFilters } from "@/components/pins/pin-filters";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useDefaultOwnership,
  useHasIncidentAccess,
} from "@/hooks/use-auth-access";
import Colors from "@/lib/colors";
import { INCIDENT_CONFIG } from "@/lib/config/incident-config";
import { INCIDENT_STATUS_CONFIG } from "@/lib/constants/incident-status";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type {
  Equipment,
  EquipmentFilters as EquipmentFiltersType,
  Incident,
  Inventory,
  InventoryFilters as InventoryFiltersType,
  Pin,
  PinFilters as PinFiltersType,
} from "@pin/contracts/entities";
import { equipmentConditionValues } from "@pin/contracts/equipment/values";
import type { IncidentListQuery } from "@pin/contracts/incidents";
import {
  incidentStatusValues,
  incidentTypeValues,
} from "@pin/contracts/incidents/values";
import { inventoryStockStatusValues } from "@pin/contracts/inventory/values";
import {
  activePinStatusFilterValues,
  pinOwnershipFilterValues,
  pinPriorityFilterValues,
  recurrenceFrequencyValues,
} from "@pin/contracts/pins/values";
import { Building2, Package, Wrench } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaShieldAlt } from "react-icons/fa";
import {
  useMappedinIntegration,
  type MapViewMode,
} from "./hooks/useMappedinIntegration";
import { MapControls } from "./map-controls";
import { MapSelectionDialog } from "./map-selection-dialog";
import {
  createEquipmentMarkerHtml,
  createInventoryMarkerHtml,
  createMarkerHtml,
  getDefaultLevel,
  getLevelsForMap,
  incidentMarkerHtml,
} from "./map-utils";

// ─── View modes ────────────────────────────────────
const VIEW_MODES = ["pins", "equipment", "incidents", "inventory"] as const;

// ─── Pin filter values ─────────────────────────────
const OWNERSHIP_VALUES = pinOwnershipFilterValues;
const PIN_STATUS_VALUES = activePinStatusFilterValues;
const PIN_PRIORITY_VALUES = pinPriorityFilterValues;
const FREQUENCY_VALUES = recurrenceFrequencyValues;

// ─── Equipment filter values ───────────────────────
const CONDITION_VALUES = equipmentConditionValues;

// ─── Incident filter values ────────────────────────
const INCIDENT_STATUS_VALUES = incidentStatusValues;
const INCIDENT_TYPE_VALUES = incidentTypeValues;

// ─── Inventory filter values ───────────────────────
const STOCK_STATUS_VALUES = inventoryStockStatusValues;

const mapParsers = {
  view: parseAsStringLiteral(VIEW_MODES),
  level: parseAsString,

  // Pin filters
  ownership: parseAsStringLiteral(OWNERSHIP_VALUES),
  departments: parseAsArrayOf(parseAsString).withDefault([]),
  status: parseAsStringLiteral(PIN_STATUS_VALUES),
  priority: parseAsStringLiteral(PIN_PRIORITY_VALUES),
  frequency: parseAsStringLiteral(FREQUENCY_VALUES),
  pinLevel: parseAsString,
  from: parseAsString,
  to: parseAsString,
  isPrivate: parseAsBoolean,
  isRecurring: parseAsBoolean,
  isOneTime: parseAsBoolean,
  isPaused: parseAsBoolean,
  isCreated: parseAsBoolean,
  isCompleted: parseAsBoolean,

  // Equipment filters
  condition: parseAsStringLiteral(CONDITION_VALUES),
  equipmentTypeId: parseAsString,
  eqDepartments: parseAsArrayOf(parseAsString).withDefault([]),
  building: parseAsString,
  eqLevel: parseAsString,
  location: parseAsString,
  endOfLifeYear: parseAsInteger,

  // Incident filters
  incidentStatus: parseAsStringLiteral(INCIDENT_STATUS_VALUES),
  incidentType: parseAsStringLiteral(INCIDENT_TYPE_VALUES),
  incLevel: parseAsString,
  incFrom: parseAsString,
  incTo: parseAsString,

  // Inventory filters
  invCategories: parseAsArrayOf(parseAsString).withDefault([]),
  invStatus: parseAsStringLiteral(STOCK_STATUS_VALUES),
  invDepartments: parseAsArrayOf(parseAsString).withDefault([]),
  invLevel: parseAsString,
};

const DIALOG_CONFIG: Record<
  MapViewMode,
  { title: string; colorClass: string; label: string }
> = {
  pins: { title: "Select Pin", colorClass: "bg-blue-500/10", label: "pins" },
  equipment: {
    title: "Select Equipment",
    colorClass: "bg-orange-500/10",
    label: "equipment items",
  },
  incidents: {
    title: "Select Incident",
    colorClass: "bg-red-500/10",
    label: "incidents",
  },
  inventory: {
    title: "Select Inventory",
    colorClass: "bg-green-500/10",
    label: "inventory items",
  },
};

function PinDialogItem({ item }: { item: Pin }) {
  return (
    <>
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: item.department?.color || Colors.gray.dark }}
      >
        {item.department?.icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.department.icon}
            alt={item.department.name}
            className="w-5 h-5"
            style={{ filter: "brightness(0) invert(1)" }}
          />
        ) : (
          <Building2 className="w-4 h-4 text-white" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {item.title}
        </p>
        {item.department && (
          <p className="text-xs text-muted-foreground truncate">
            {item.department.name}
          </p>
        )}
      </div>
    </>
  );
}

function EquipmentDialogItem({ item }: { item: Equipment }) {
  return (
    <>
      <div
        className="w-8 h-8 rounded flex items-center justify-center shrink-0"
        style={{
          backgroundColor: item.equipmentType?.color || Colors.orange.medium,
        }}
      >
        {item.equipmentType?.icon ? (
          <Image
            src={item.equipmentType.icon}
            alt={item.equipmentType.name}
            width={20}
            height={20}
            className="w-5 h-5"
            style={{ filter: "brightness(0) invert(1)" }}
            unoptimized
          />
        ) : (
          <Wrench className="w-4 h-4 text-white" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {item.name}
        </p>
        {item.equipmentType && (
          <p className="text-xs text-muted-foreground truncate">
            {item.equipmentType.name}
          </p>
        )}
      </div>
    </>
  );
}

function IncidentDialogItem({ item }: { item: Incident }) {
  const statusConfig = INCIDENT_STATUS_CONFIG[item.status];
  const typeConfig = INCIDENT_CONFIG[item.incidentType];
  return (
    <>
      <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-red-500/15">
        <FaShieldAlt className="w-4 h-4 text-red-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {item.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-full",
              statusConfig.bg,
              statusConfig.textColor,
            )}
          >
            {statusConfig.label}
          </span>
          {typeConfig && (
            <span className="text-xs text-muted-foreground">
              {typeConfig.label}
            </span>
          )}
        </div>
      </div>
    </>
  );
}

function InventoryDialogItem({ item }: { item: Inventory }) {
  return (
    <>
      <div
        className="w-8 h-8 rounded flex items-center justify-center shrink-0"
        style={{ backgroundColor: Colors.green.medium }}
      >
        <Package className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {item.name}
        </p>
        {item.category && (
          <p className="text-xs text-muted-foreground truncate">
            {item.category.name}
          </p>
        )}
      </div>
    </>
  );
}

export function MapTab() {
  const router = useRouter();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const hasIncidentAccess = useHasIncidentAccess();
  const defaultOwnership = useDefaultOwnership();
  const user = useAuthStore((state) => state.user);

  const tenant = useAuthStore((state) => state.tenant);
  const levels = useMemo(
    () => getLevelsForMap(tenant?.levels),
    [tenant?.levels],
  );
  const defaultLevel = useMemo(
    () => getDefaultLevel(tenant?.levels),
    [tenant?.levels],
  );

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [params, setParams] = useQueryStates(mapParsers);

  const viewMode = params.view ?? "pins";

  const nullAllParams = useMemo(
    () =>
      Object.fromEntries(Object.keys(mapParsers).map((k) => [k, null])) as {
        [K in keyof typeof mapParsers]: null;
      },
    [],
  );

  const setViewMode = useCallback(
    (mode: MapViewMode) => {
      setParams({
        ...nullAllParams,
        view: mode,
        level: params.level,
        ...(mode === "pins" && { ownership: defaultOwnership }),
      });
    },
    [setParams, defaultOwnership, nullAllParams, params.level],
  );

  const selectedLevel = params.level || defaultLevel || null;
  const setSelectedLevel = useCallback(
    (level: string | null) => setParams({ level }),
    [setParams],
  );

  // Write defaults to URL on mount
  const currentView = params.view;
  const currentOwnership = params.ownership;
  useEffect(() => {
    const isPinsView = (currentView ?? "pins") === "pins";
    if (!currentView || (isPinsView && !currentOwnership)) {
      setParams({
        view: currentView ?? "pins",
        ...(isPinsView && !currentOwnership && { ownership: defaultOwnership }),
      });
    }
  }, [currentView, currentOwnership, defaultOwnership, setParams]);

  // ─── Pin filters ─────────────────────────────────
  const activeOwnership = params.ownership ?? defaultOwnership;
  const accessibleDepartmentIds = user?.departments?.map((d) => d.id);
  const pinFilters: Partial<PinFiltersType> = useMemo(
    () => ({
      ownership: activeOwnership,
      departmentIds:
        params.departments.length > 0
          ? params.departments
          : accessibleDepartmentIds,
      status: params.status ?? undefined,
      priority: params.priority ?? undefined,
      isPrivate: params.isPrivate ?? undefined,
      isRecurring: params.isRecurring ?? undefined,
      isOneTime: params.isOneTime ?? undefined,
      recurrenceFrequency: params.frequency ?? undefined,
      isPaused: params.isPaused ?? undefined,
      isCreated: params.isCreated ?? undefined,
      isCompleted: params.isCompleted ?? undefined,
      levelId: params.pinLevel ?? undefined,
      createdAfter: params.from ?? undefined,
      createdBefore: params.to ?? undefined,
    }),
    [params, activeOwnership, accessibleDepartmentIds],
  );

  // ─── Equipment filters ───────────────────────────
  const equipmentFilters: Partial<EquipmentFiltersType> = useMemo(
    () => ({
      condition: params.condition ?? undefined,
      equipmentTypeId: params.equipmentTypeId ?? undefined,
      departmentIds:
        params.eqDepartments.length > 0 ? params.eqDepartments : undefined,
      building: params.building ?? undefined,
      levelId: params.eqLevel ?? undefined,
      locationId: params.location ?? undefined,
      endOfLifeYear: params.endOfLifeYear ?? undefined,
    }),
    [params],
  );

  const { departmentIds: _dept, ...equipFiltersWithoutDept } = equipmentFilters;
  const effectiveEquipmentFilters = useMemo(() => {
    if (equipmentFilters.equipmentTypeId) return equipFiltersWithoutDept;
    return equipmentFilters;
  }, [equipmentFilters, equipFiltersWithoutDept]);

  // ─── Incident filters ────────────────────────────
  const incidentFilters: Partial<IncidentListQuery> = useMemo(
    () => ({
      status: params.incidentStatus ?? undefined,
      incidentType: params.incidentType ?? undefined,
      levelId: params.incLevel ?? undefined,
      createdAfter: params.incFrom ?? undefined,
      createdBefore: params.incTo ?? undefined,
    }),
    [params],
  );

  // ─── Inventory filters ───────────────────────────
  const inventoryFilters: Partial<InventoryFiltersType> = useMemo(
    () => ({
      categoriesIds:
        params.invCategories.length > 0 ? params.invCategories : undefined,
      status: params.invStatus ?? undefined,
      departmentIds:
        params.invDepartments.length > 0 ? params.invDepartments : undefined,
      levelId: params.invLevel ?? undefined,
    }),
    [params],
  );

  // ─── Overlapping items dialog ────────────────────

  const [overlappingItems, setOverlappingItems] = useState<any[]>([]);
  const [isSelectionOpen, setIsSelectionOpen] = useState(false);

  // ─── Data fetching ───────────────────────────────
  const {
    data: pinsResponse,
    refetch: refetchPins,
    isLoading: isPinsLoading,
  } = useMapPins({
    ...pinFilters,
    levelId: selectedLevel || undefined,
  });
  const pins = useMemo(() => pinsResponse?.data ?? [], [pinsResponse?.data]);
  const pinsTotalCount = pinsResponse?.meta?.totalCount ?? 0;
  const pinsOwnershipCounts = pinsResponse?.meta?.counts;

  const {
    data: equipmentResponse,
    refetch: refetchEquipment,
    isLoading: isEquipmentLoading,
  } = useMapEquipment({
    ...effectiveEquipmentFilters,
    levelId: selectedLevel || undefined,
  });
  const equipment = useMemo(
    () => equipmentResponse?.data ?? [],
    [equipmentResponse?.data],
  );
  const equipmentTotalCount = equipmentResponse?.meta?.totalCount ?? 0;

  const {
    data: incidentsResponse,
    refetch: refetchIncidents,
    isLoading: isIncidentsLoading,
  } = useMapIncidents({
    ...incidentFilters,
    levelId: selectedLevel || undefined,
  });
  const incidents = useMemo(
    () => incidentsResponse?.data ?? [],
    [incidentsResponse?.data],
  );
  const incidentsTotalCount = incidentsResponse?.meta?.totalCount ?? 0;

  const {
    data: inventoryResponse,
    refetch: refetchInventory,
    isLoading: isInventoryLoading,
  } = useMapInventory({
    ...inventoryFilters,
    levelId: selectedLevel || undefined,
  });
  const inventory = useMemo(
    () => inventoryResponse?.data ?? [],
    [inventoryResponse?.data],
  );
  const inventoryTotalCount = inventoryResponse?.meta?.totalCount ?? 0;

  const isDataLoading =
    viewMode === "pins"
      ? isPinsLoading
      : viewMode === "equipment"
        ? isEquipmentLoading
        : viewMode === "incidents"
          ? isIncidentsLoading
          : isInventoryLoading;

  const totalCount =
    viewMode === "pins"
      ? pinsTotalCount
      : viewMode === "equipment"
        ? equipmentTotalCount
        : viewMode === "incidents"
          ? incidentsTotalCount
          : inventoryTotalCount;

  const activeItems = useMemo(() => {
    switch (viewMode) {
      case "pins":
        return pins;
      case "equipment":
        return equipment;
      case "incidents":
        return incidents;
      case "inventory":
        return inventory;
    }
  }, [viewMode, pins, equipment, incidents, inventory]);

  const getMarkerHtml = useCallback(
    (item: any) => {
      switch (viewMode) {
        case "pins":
          return createMarkerHtml(item.department, item.department?.icon);
        case "equipment":
          return createEquipmentMarkerHtml(item.equipmentType);
        case "incidents":
          return incidentMarkerHtml();
        case "inventory":
          return createInventoryMarkerHtml();
      }
    },
    [viewMode],
  );

  // ─── Filter change handlers ──────────────────────
  const handlePinFiltersChange = useCallback(
    (newFilters: Partial<PinFiltersType>) => {
      setParams({
        ownership: newFilters.ownership ?? null,
        departments: newFilters.departmentIds ?? null,
        status: newFilters.status ?? null,
        priority: newFilters.priority ?? null,
        frequency: newFilters.recurrenceFrequency ?? null,
        pinLevel: newFilters.levelId ?? null,
        from: newFilters.createdAfter ?? null,
        to: newFilters.createdBefore ?? null,
        isPrivate: newFilters.isPrivate || null,
        isRecurring: newFilters.isRecurring || null,
        isOneTime: newFilters.isOneTime || null,
        isPaused: newFilters.isPaused || null,
        isCreated: newFilters.isCreated || null,
        isCompleted: newFilters.isCompleted || null,
      });
    },
    [setParams],
  );

  const handleEquipmentFiltersChange = useCallback(
    (newFilters: Partial<EquipmentFiltersType>) => {
      setParams({
        condition: newFilters.condition ?? null,
        equipmentTypeId: newFilters.equipmentTypeId ?? null,
        eqDepartments: newFilters.departmentIds ?? null,
        building: newFilters.building ?? null,
        eqLevel: newFilters.levelId ?? null,
        location: newFilters.locationId ?? null,
        endOfLifeYear: newFilters.endOfLifeYear ?? null,
      });
    },
    [setParams],
  );

  const handleIncidentFiltersChange = useCallback(
    (newFilters: Partial<IncidentListQuery>) => {
      setParams({
        incidentStatus: newFilters.status ?? null,
        incidentType: newFilters.incidentType ?? null,
        incLevel: newFilters.levelId ?? null,
        incFrom: newFilters.createdAfter ?? null,
        incTo: newFilters.createdBefore ?? null,
      });
    },
    [setParams],
  );

  const handleInventoryFiltersChange = useCallback(
    (newFilters: Partial<InventoryFiltersType>) => {
      const status = Array.isArray(newFilters.status)
        ? (newFilters.status[0] ?? null)
        : (newFilters.status ?? null);
      setParams({
        invCategories: newFilters.categoriesIds ?? null,
        invStatus: status,
        invDepartments: newFilters.departmentIds ?? null,
        invLevel: newFilters.levelId ?? null,
      });
    },
    [setParams],
  );

  // ─── Navigation ──────────────────────────────────
  const routeForViewMode = useMemo(() => {
    switch (viewMode) {
      case "pins":
        return "/pins";
      case "equipment":
        return "/equipment";
      case "incidents":
        return "/incidents";
      case "inventory":
        return "/inventory";
    }
  }, [viewMode]);

  const handleEntitySelect = useCallback(
    (id: string) => {
      setIsSelectionOpen(false);
      router.push(`${routeForViewMode}/${id}?from=map`);
    },
    [router, routeForViewMode],
  );

  const handleOverlappingItems = useCallback((items: any[]) => {
    setOverlappingItems(items);
    setIsSelectionOpen(true);
  }, []);

  const { isLoading, error, setFloor } = useMappedinIntegration({
    mapContainerRef,
    items: activeItems,
    getMarkerHtml,
    selectedLevel,
    setSelectedLevel,
    defaultLevel,
    router,
    onItemSelect: handleEntitySelect,
    onOverlappingItems: handleOverlappingItems,
  });

  const handleLevelChange = useCallback(
    (levelId: string) => {
      setSelectedLevel(levelId);
      setFloor(levelId);
    },
    [setSelectedLevel, setFloor],
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (viewMode === "pins") {
      await refetchPins();
    } else if (viewMode === "equipment") {
      await refetchEquipment();
    } else if (viewMode === "incidents") {
      await refetchIncidents();
    } else {
      await refetchInventory();
    }
    setIsRefreshing(false);
  };

  const dialogConfig = DIALOG_CONFIG[viewMode];

  const renderDialogItem = useCallback(
    (item: any) => {
      switch (viewMode) {
        case "pins":
          return <PinDialogItem item={item} />;
        case "equipment":
          return <EquipmentDialogItem item={item} />;
        case "incidents":
          return <IncidentDialogItem item={item} />;
        case "inventory":
          return <InventoryDialogItem item={item} />;
      }
    },
    [viewMode],
  );

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(95vh-190px)] min-h-190 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full bg-muted">
        {isLoading && (
          <div className="flex items-center justify-center h-full">
            <Spinner className="h-8 w-8" />
          </div>
        )}
      </div>

      <div className="absolute top-4 left-4 z-10">
        <MapControls
          selectedLevel={selectedLevel || ""}
          levels={levels}
          onLevelChange={handleLevelChange}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          isLoading={isDataLoading}
          totalCount={totalCount}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          hasIncidentAccess={hasIncidentAccess}
          filterSlot={
            viewMode === "pins" ? (
              <PinFilters
                filters={pinFilters}
                onFiltersChange={handlePinFiltersChange}
                showGroupsFilter={false}
                defaultOwnership={defaultOwnership}
                accessibleDepartmentIds={user?.departments?.map((d) => d.id)}
                ownershipCounts={pinsOwnershipCounts}
                isLoadingCounts={isPinsLoading}
              />
            ) : viewMode === "equipment" ? (
              <EquipmentFilters
                filters={equipmentFilters}
                onFiltersChange={handleEquipmentFiltersChange}
                accessibleDepartmentIds={user?.departments?.map((d) => d.id)}
              />
            ) : viewMode === "incidents" ? (
              <IncidentFilterBar
                filters={incidentFilters}
                onFiltersChange={handleIncidentFiltersChange}
              />
            ) : (
              <InventoryFilterBar
                filters={inventoryFilters}
                onFiltersChange={handleInventoryFiltersChange}
                accessibleDepartmentIds={user?.departments?.map((d) => d.id)}
              />
            )
          }
        />
      </div>

      <MapSelectionDialog
        open={isSelectionOpen}
        onOpenChange={setIsSelectionOpen}
        title={dialogConfig.title}
        colorClass={dialogConfig.colorClass}
        countText={`${overlappingItems.length} ${dialogConfig.label} found at this location`}
        items={overlappingItems}
        onSelect={handleEntitySelect}
        renderItem={renderDialogItem}
      />
    </div>
  );
}
