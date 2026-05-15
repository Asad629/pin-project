"use client";

import { usePaginatedEquipmentTypes } from "@/components/equipment/hooks/use-equipment";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import Colors from "@/lib/colors";
import { useDebouncedValue } from "@/lib/hooks";
import type { EquipmentType } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useEffect, useMemo, useRef } from "react";

interface EquipmentTypesListProps {
  onRowClick?: (type: EquipmentType) => void;
}

const PAGE_SIZE = 25;

const listParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
};

export function EquipmentTypesList({ onRowClick }: EquipmentTypesListProps) {
  const [params, setParams] = useQueryStates(listParsers, {
    urlKeys: { search: "q" },
  });
  const debouncedSearch = useDebouncedValue(params.search);
  const currentPage = params.page;
  const previousSearch = useRef(debouncedSearch);

  useEffect(() => {
    if (previousSearch.current !== debouncedSearch) {
      previousSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const {
    data: equipmentTypesResponse,
    isLoading,
    isFetching,
    error,
  } = usePaginatedEquipmentTypes({
    q: debouncedSearch,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const equipmentTypes = equipmentTypesResponse?.data ?? [];
  const totalCount = equipmentTypesResponse?.meta.totalCount ?? 0;

  const columns: ColumnDef<EquipmentType>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        size: 250,
        minSize: 250,
        maxSize: 250,
        cell: ({ row }) => {
          const type = row.original;
          return (
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: type.color || Colors.gray.dark }}
              >
                {type.icon && (
                  <Image
                    src={type.icon}
                    alt={type.name}
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain"
                    unoptimized
                  />
                )}
              </div>
              <span className="font-medium">{type.name}</span>
            </div>
          );
        },
      },
      {
        id: "description",
        header: "Description",
        cell: ({ row }) => (
          <span className="text-muted-foreground truncate">
            {row.original.description || "—"}
          </span>
        ),
      },
      {
        accessorKey: "equipmentCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Equipment" />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.equipmentCount ?? 0}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <SearchInput
          value={params.search}
          onChange={(search) => setParams({ search })}
          placeholder="Search equipment types..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={equipmentTypes}
          columns={columns}
          hideHeader
          onRowClick={onRowClick}
          showActions={false}
          isLoading={isLoading}
          isFetching={isFetching && !isLoading}
          error={error instanceof Error ? error.message : undefined}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(page) => setParams({ page })}
        />
      </div>
    </div>
  );
}
