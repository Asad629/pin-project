"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { cn } from "@/lib/utils";
import type { Inventory } from "@pin/contracts/entities";
import { MapPin, Package, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface InventoryCardProps {
  inventory: Inventory;
  showLocation?: boolean;
  interactive?: boolean;
}

function InfoRow({
  icon,
  iconBgColor,
  iconBorderColor,
  children,
}: {
  icon: React.ReactNode;
  iconBgColor: string;
  iconBorderColor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "w-6 h-6 rounded-md flex items-center justify-center border",
          iconBgColor,
          iconBorderColor || "border-transparent",
        )}
      >
        {icon}
      </div>
      <span className="text-xs text-muted-foreground truncate">{children}</span>
    </div>
  );
}

export function InventoryCard({
  inventory,
  showLocation = true,
  interactive = true,
}: InventoryCardProps) {
  const qty = inventory.quantityOnHand ?? 0;
  const min = inventory.minThreshold ?? 0;
  const max = inventory.maxQuantityOnHand ?? 0;
  const isLowStock = qty < min && qty > 0;
  const isOutOfStock = qty === 0;
  const isOverstocked = max > 0 && qty > max;

  const content = (
    <>
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-foreground truncate">
              {inventory.name}
            </h4>
            {showLocation && inventory.location && (
              <p className="text-xs text-muted-foreground/70 mt-0.5 truncate">
                {inventory.location.name}
              </p>
            )}
          </div>
        </div>

        {inventory.category && !inventory.equipment && (
          <InfoRow
            icon={<Package className="w-3 h-3 text-green-500" />}
            iconBgColor="bg-green-500/10"
            iconBorderColor="border-green-500/30"
          >
            {inventory.category.name}
          </InfoRow>
        )}

        {inventory.equipment && (
          <InfoRow
            icon={<Wrench className="w-3 h-3 text-orange-500" />}
            iconBgColor="bg-orange-500/10"
            iconBorderColor="border-orange-500/30"
          >
            {inventory.equipment.name}
          </InfoRow>
        )}

        {inventory.department && (
          <div className="flex items-center gap-2">
            <DepartmentIcon
              department={inventory.department}
              containerSize={24}
              size={12}
            />
            <span className="text-xs text-muted-foreground truncate">
              {inventory.department.name}
            </span>
          </div>
        )}

        {!showLocation && inventory.location && (
          <InfoRow
            icon={<MapPin className="w-3 h-3 text-emerald-500" />}
            iconBgColor="bg-emerald-500/10"
            iconBorderColor="border-emerald-500/30"
          >
            {inventory.location.name}
          </InfoRow>
        )}

        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
              isLowStock || isOutOfStock
                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                : "bg-green-500/10 text-green-600 dark:text-green-400",
            )}
          >
            <Package className="w-3 h-3" />
            {qty} on hand
          </span>
          {isLowStock && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-600 text-white">
              Low Stock
            </span>
          )}
          {isOutOfStock && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-600 text-white">
              Out of Stock
            </span>
          )}
          {isOverstocked && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-600 text-white">
              Overstocked
            </span>
          )}
        </div>
      </div>

      {inventory.supplier?.logo && (
        <div className="absolute bottom-3 right-3">
          <div className="bg-surface rounded-md p-1.5 shadow-sm border border-border">
            <Image
              src={inventory.supplier.logo}
              alt={inventory.supplier.name}
              width={60}
              height={24}
              className="object-contain"
              unoptimized
            />
          </div>
        </div>
      )}
    </>
  );

  if (!interactive) {
    return (
      <div className="block p-4 rounded-lg bg-surface border border-border relative">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/inventory/${inventory.id}`}
      className="block p-4 rounded-lg bg-surface border border-border hover:border-border hover:shadow-sm transition-all relative"
    >
      {content}
    </Link>
  );
}
