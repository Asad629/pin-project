"use client";

import { DepartmentChips } from "@/components/shared/avatars/department-chips";
import { useHasPermission } from "@/hooks/use-auth-access";
import { getLevelName } from "@/lib/levels";
import type { Equipment } from "@pin/contracts/entities";
import { ChevronRight, Wrench } from "lucide-react";
import Link from "next/link";
import { useOutOfServiceEquipment } from "./hooks/use-out-of-service-equipment";

function formatLocation(equipment: Equipment): string | null {
  const locationName = equipment.location?.name;
  const levelName = equipment.levelId ? getLevelName(equipment.levelId) : "";
  if (!locationName && !levelName) return null;
  if (locationName && levelName) return `${locationName}, ${levelName}`;
  return locationName || levelName;
}

function EquipmentRow({ equipment }: { equipment: Equipment }) {
  const location = formatLocation(equipment);

  return (
    <Link
      href={`/equipment/${equipment.id}`}
      className="flex items-center justify-between gap-3 py-4 hover:bg-muted/40 -mx-4 px-4 transition-colors w-[calc(100%+2rem)]"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="shrink-0">
          <div className="bg-orange-500/10 rounded-xl h-9 w-9 flex items-center justify-center">
            <Wrench className="h-[18px] w-[18px] text-orange-600 dark:text-orange-400" />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground truncate">
            {equipment.name}
          </p>
          {location && (
            <p className="text-xs text-muted-foreground/70 truncate mt-0.5">
              {location}
            </p>
          )}
          {equipment.departments && equipment.departments.length > 0 && (
            <div className="mt-1">
              <DepartmentChips departments={equipment.departments} size="sm" />
            </div>
          )}
        </div>
      </div>
      <span className="bg-red-500/10 text-red-600 dark:text-red-400 rounded-md px-2 py-1 text-[11px] font-semibold shrink-0">
        Out of Service
      </span>
    </Link>
  );
}

export function OutOfServiceEquipment() {
  const canReadEquipment = useHasPermission("equipment.read");
  const { equipment, outOfServiceCount, isLoading } =
    useOutOfServiceEquipment();

  if (!canReadEquipment) return null;
  if (isLoading) return null;
  if (outOfServiceCount === 0 && equipment.length === 0) return null;

  return (
    <section>
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-surface">
        <div className="border-b border-border/60 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-red-500/10 p-2.5">
              <Wrench className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Equipment Offline
                </h2>
                {outOfServiceCount > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-red-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    {outOfServiceCount}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground/75">
                Equipment currently marked out of service.
              </p>
            </div>
          </div>
        </div>
        <div className="px-4">
          {equipment.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground/70 py-3">
              All equipment operational
            </p>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {equipment.map((item) => (
                  <li key={item.id}>
                    <EquipmentRow equipment={item} />
                  </li>
                ))}
              </ul>
              <div className="border-t border-border/60 py-3">
                <Link
                  href="/equipment?condition=OUT_OF_SERVICE"
                  className="flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  View all{" "}
                  {outOfServiceCount > equipment.length
                    ? outOfServiceCount
                    : ""}{" "}
                  equipment
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
