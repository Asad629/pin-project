"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Manufacturer } from "@pin/contracts/entities";
import Image from "next/image";

interface ManufacturerInfoTabProps {
  manufacturer: Manufacturer;
}

export function ManufacturerInfoTab({
  manufacturer,
}: ManufacturerInfoTabProps) {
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
            <p className="mt-1 text-base">{manufacturer.name}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Logo
            </label>
            <div className="mt-2">
              {manufacturer.logo ? (
                <div className="p-4 border rounded-md bg-muted/50">
                  <Image
                    src={manufacturer.logo}
                    alt={manufacturer.name}
                    width={200}
                    height={64}
                    className="h-16 w-auto object-contain"
                    unoptimized
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No logo set</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
