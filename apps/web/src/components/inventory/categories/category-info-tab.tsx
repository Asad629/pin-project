"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { InventoryCategory } from "@pin/contracts/entities";

interface CategoryInfoTabProps {
  category: InventoryCategory;
}

export function CategoryInfoTab({ category }: CategoryInfoTabProps) {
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
            <p className="mt-1 text-base">{category.name}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
