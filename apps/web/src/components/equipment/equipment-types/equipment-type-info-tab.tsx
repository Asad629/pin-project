"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Colors from "@/lib/colors";
import type { EquipmentType } from "@pin/contracts/entities";
import Image from "next/image";

interface EquipmentTypeInfoTabProps {
  equipmentType: EquipmentType;
}

export function EquipmentTypeInfoTab({
  equipmentType,
}: EquipmentTypeInfoTabProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Name
            </label>
            <p className="mt-1 text-base">{equipmentType.name}</p>
          </div>

          {equipmentType.description && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Description
              </label>
              <p className="mt-1 text-base">{equipmentType.description}</p>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Color
            </label>
            <div className="mt-1 flex items-center gap-3">
              <div
                className="w-10 h-10 rounded border border-border"
                style={{
                  backgroundColor: equipmentType.color || Colors.gray.dark,
                }}
              />
              <span className="text-sm font-mono">
                {equipmentType.color || Colors.gray.dark}
              </span>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Icon
            </label>
            <div className="mt-1">
              {equipmentType.icon ? (
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: equipmentType.color || Colors.gray.dark,
                    }}
                  >
                    <Image
                      src={equipmentType.icon}
                      alt={equipmentType.name}
                      width={24}
                      height={24}
                      className="w-6 h-6 object-contain"
                      unoptimized
                    />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {equipmentType.icon}
                  </span>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No icon set</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
