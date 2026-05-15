import { api } from "@/lib/api";
import type { AuditLogEntry } from "@pin/contracts/entities";
import { settingsKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface AuditLogFilters {
  resource?: string;
  actorId?: string;
  from?: string;
  to?: string;
}

export function useAuditLogs(
  page: number,
  pageSize: number,
  filters: AuditLogFilters = {},
) {
  const params = new URLSearchParams();
  params.set("limit", String(pageSize));
  params.set("offset", String(page * pageSize));
  if (filters.resource) params.set("resource", filters.resource);
  if (filters.actorId) params.set("actorId", filters.actorId);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);

  return useQuery({
    queryKey: settingsKeys.auditLogs(page, pageSize, filters),
    queryFn: async () => {
      return api.get<{
        data: AuditLogEntry[];
        meta: { totalCount: number };
      }>(`/audit-logs?${params}`);
    },
    placeholderData: keepPreviousData,
  });
}
