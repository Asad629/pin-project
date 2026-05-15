"use client";

import {
  useIncidents,
  useSearchIncidents,
} from "@/components/incidents/hooks/use-incidents";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  INCIDENT_CONFIG,
  INCIDENT_TYPE_COLORS,
} from "@/lib/config/incident-config";
import { getIncidentStatusConfig } from "@/lib/constants/incident-status";
import { useDebouncedValue } from "@/lib/hooks";
import { getLevelName } from "@/lib/levels";
import { getFullName } from "@/lib/utils";
import type { Incident } from "@pin/contracts/entities";
import type { IncidentListQuery } from "@pin/contracts/incidents";
import {
  incidentStatusValues,
  incidentTypeValues,
} from "@pin/contracts/incidents/values";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Activity,
  AlertTriangle,
  FileText,
  MapPin,
  Shield,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { IncidentFilterBar } from "./incident-filters";

const INCIDENT_STATUS_VALUES = incidentStatusValues;
const INCIDENT_TYPE_VALUES = incidentTypeValues;

const incidentParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  status: parseAsStringLiteral(INCIDENT_STATUS_VALUES),
  incidentType: parseAsStringLiteral(INCIDENT_TYPE_VALUES),
  subcategory: parseAsString,
  level: parseAsString,
  from: parseAsString,
  to: parseAsString,
};

const PAGE_SIZE = 25;

function useTableColumns() {
  return useMemo<ColumnDef<Incident>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Title" />
        ),
        cell: ({ row }) => {
          const incident = row.original;
          return (
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-red-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-medium max-w-xs truncate">
                  {incident.title || "Untitled"}
                </span>
                {incident.caseId && (
                  <span className="text-xs text-muted-foreground/70">
                    Case #{incident.caseId}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "incidentType",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Type" />
        ),
        cell: ({ row }) => {
          const type = row.original.incidentType;
          const config = INCIDENT_CONFIG[type as keyof typeof INCIDENT_CONFIG];
          if (!config)
            return <span className="text-muted-foreground/70">—</span>;

          const iconMap = {
            shield: <Shield className="w-3 h-3" />,
            "alert-triangle": <AlertTriangle className="w-3 h-3" />,
            activity: <Activity className="w-3 h-3" />,
          } as const;

          return (
            <Badge
              variant="outline"
              className={`${INCIDENT_TYPE_COLORS[type as keyof typeof INCIDENT_TYPE_COLORS] || "bg-muted/50 text-foreground"} rounded-md px-2 py-1 text-xs font-medium`}
            >
              {iconMap[config.icon]}
              {config.label}
            </Badge>
          );
        },
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const config = getIncidentStatusConfig(row.original.status);
          return (
            <Badge
              variant="outline"
              className={`${config.bg} ${config.textColor} rounded-md px-2 py-1 text-xs font-semibold`}
            >
              {config.icon}
              {config.label}
            </Badge>
          );
        },
      },
      {
        accessorKey: "reportedBy",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Reported By" />
        ),
        cell: ({ row }) => {
          const reportedBy = row.original.reportedBy;
          if (!reportedBy)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={reportedBy} size={24} />
              <span className="text-sm">{getFullName(reportedBy)}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "assignee",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Assignee" />
        ),
        cell: ({ row }) => {
          const assignee = row.original.assignee;
          if (!assignee)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={assignee} size={24} />
              <span className="text-sm">{getFullName(assignee)}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "location",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => {
          const incident = row.original;
          const location = incident.location;
          const levelId = incident.levelId;
          if (!location && !levelId)
            return <span className="text-muted-foreground/70">—</span>;
          const locationName = location?.name || "Unspecified";
          const levelName = levelId ? getLevelName(levelId) : "";
          const levelText = levelName ? `, ${levelName}` : "";
          return (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>
                {locationName}
                {levelText}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "followers",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Followers" />
        ),
        cell: ({ row }) => {
          const followers = row.original.followers || [];
          if (followers.length === 0)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground cursor-pointer">
                    <Users className="h-3 w-3" />
                    <span>{followers.length}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  hideArrow
                  className="p-3 max-h-48 overflow-y-auto bg-surface text-foreground border shadow-lg max-w-70"
                >
                  <div className="text-xs text-muted-foreground font-medium mb-2">
                    {followers.length} follower
                    {followers.length !== 1 ? "s" : ""}
                  </div>
                  <div className="space-y-1.5">
                    {followers.map((follower) => (
                      <div
                        key={follower.id}
                        className="flex items-center gap-2"
                      >
                        <UserAvatar user={follower} size={24} />
                        <span className="text-sm">{getFullName(follower)}</span>
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        },
      },
      {
        id: "reports",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Reports" />
        ),
        cell: ({ row }) => {
          const count = row.original._count?.reports ?? 0;
          if (count === 0)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <FileText className="h-3 w-3 shrink-0" />
              <span>{count}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) => {
          const date = new Date(row.original.createdAt);
          return (
            <span className="text-sm text-muted-foreground">
              {date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              {date.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          );
        },
      },
    ],
    [],
  );
}

export function IncidentsTab() {
  const router = useRouter();

  const [params, setParams] = useQueryStates(incidentParsers, {
    urlKeys: { search: "q" },
  });
  const currentPage = params.page;

  const columns = useTableColumns();

  const filters: Partial<IncidentListQuery> = useMemo(
    () => ({
      status: params.status ?? undefined,
      incidentType: params.incidentType ?? undefined,
      incidentSubcategory: params.subcategory ?? undefined,
      levelId: params.level ?? undefined,
      createdAfter: params.from ?? undefined,
      createdBefore: params.to ?? undefined,
    }),
    [params],
  );

  const debouncedSearch = useDebouncedValue(params.search);
  const isSearching = debouncedSearch.trim().length > 0;
  const prevSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearch) {
      prevSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const {
    data: incidentsResponse,
    isLoading: isListLoading,
    isFetching: isListFetching,
    error: listError,
  } = useIncidents({
    ...filters,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = useSearchIncidents(debouncedSearch, filters, currentPage, PAGE_SIZE);

  const incidents = useMemo(() => {
    if (isSearching) return searchData?.data ?? [];
    return incidentsResponse?.data ?? [];
  }, [isSearching, searchData, incidentsResponse]);

  const totalCount = isSearching
    ? (searchData?.meta?.totalCount ?? 0)
    : (incidentsResponse?.meta?.totalCount ?? 0);
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const error = isSearching ? searchError : listError;

  const handleFiltersChange = useCallback(
    (newFilters: Partial<IncidentListQuery>) => {
      setParams({
        status: newFilters.status ?? null,
        incidentType: newFilters.incidentType ?? null,
        subcategory: newFilters.incidentSubcategory ?? null,
        level: newFilters.levelId ?? null,
        from: newFilters.createdAfter ?? null,
        to: newFilters.createdBefore ?? null,
        page: 0,
      });
    },
    [setParams],
  );

  const handleRowClick = useCallback(
    (incident: Incident) => {
      router.push(`/incidents/${incident.id}`);
    },
    [router],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <IncidentFilterBar
          filters={filters}
          onFiltersChange={handleFiltersChange}
        />

        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search incidents..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={incidents}
          columns={columns}
          hideHeader
          isLoading={isLoading}
          isFetching={
            (isSearching ? isSearchFetching : isListFetching) && !isLoading
          }
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          onRowClick={handleRowClick}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(p) => setParams({ page: p })}
        />
      </div>
    </div>
  );
}
