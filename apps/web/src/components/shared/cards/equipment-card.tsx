"use client";

import { DepartmentChips } from "@/components/shared/avatars/department-chips";
import { getConditionConfig } from "@/lib/equipment";
import { cn } from "@/lib/utils";
import type { Equipment } from "@pin/contracts/entities";
import { Activity, MapPin, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface EquipmentCardProps {
  equipment: Equipment;
  showLocation?: boolean;
  showDepartment?: boolean;
  interactive?: boolean;
}

function InfoRow({
  icon,
  iconBgColor,
  iconBorderColor,
  children,
  textColor,
}: {
  icon: React.ReactNode;
  iconBgColor: string;
  iconBorderColor?: string;
  children: React.ReactNode;
  textColor?: string;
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
      <span
        className={cn("text-xs truncate", textColor || "text-muted-foreground")}
      >
        {children}
      </span>
    </div>
  );
}

export function EquipmentCard({
  equipment,
  showLocation = true,
  showDepartment = true,
  interactive = true,
}: EquipmentCardProps) {
  const conditionConfig = getConditionConfig(equipment.condition);

  const content = (
    <>
      <div className="space-y-2.5">
        {/* Title Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-foreground truncate">
              {equipment.name}
            </h4>
            {showLocation && equipment.location && (
              <p className="text-xs text-muted-foreground/70 mt-0.5 truncate">
                {equipment.location.name}
              </p>
            )}
          </div>
        </div>

        {/* Equipment Type Row */}
        {equipment.equipmentType && (
          <InfoRow
            icon={<Wrench className="w-3 h-3 text-orange-500" />}
            iconBgColor="bg-orange-500/10"
            iconBorderColor="border-orange-500/30"
          >
            {equipment.equipmentType.name}
          </InfoRow>
        )}

        {/* Departments Row */}
        {showDepartment &&
          equipment.departments &&
          equipment.departments.length > 0 && (
            <DepartmentChips departments={equipment.departments} size="sm" />
          )}

        {/* Location Row (when not showing as subtitle) */}
        {!showLocation && equipment.location && (
          <InfoRow
            icon={<MapPin className="w-3 h-3 text-emerald-500" />}
            iconBgColor="bg-emerald-500/10"
            iconBorderColor="border-emerald-500/30"
          >
            {equipment.location.name}
          </InfoRow>
        )}

        {/* Condition Row */}
        <InfoRow
          icon={
            <Activity className={cn("w-3 h-3", conditionConfig.iconColor)} />
          }
          iconBgColor={conditionConfig.bgColor}
          iconBorderColor={conditionConfig.borderColor}
          textColor={conditionConfig.textColor}
        >
          {conditionConfig.label}
        </InfoRow>
      </div>

      {/* Manufacturer Logo */}
      {equipment.manufacturer?.logo && (
        <div className="absolute bottom-3 right-3">
          <div className="bg-surface rounded-md p-1.5 shadow-sm border border-border">
            <Image
              src={equipment.manufacturer.logo}
              alt={equipment.manufacturer.name}
              width={60}
              height={24}
              className="object-contain"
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
      href={`/equipment/${equipment.id}`}
      className="block p-4 rounded-lg bg-surface border border-border hover:border-border hover:shadow-sm transition-all relative"
    >
      {content}
    </Link>
  );
}
