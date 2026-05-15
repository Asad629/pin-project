"use client";

import { useEquipment } from "@/components/equipment/hooks/use-equipment";
import { EquipmentCard } from "@/components/shared/cards/equipment-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePaginatedSearch } from "@/lib/hooks";
import type { Equipment } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { ChevronRight, Loader2, Search, Wrench, X } from "lucide-react";
import { useMemo, useState } from "react";

interface EquipmentSelectorProps {
  value: Equipment | null;
  onChange: (equipment: Equipment | null) => void;
  locationId?: string;
}

export function EquipmentSelector({
  value,
  onChange,
  locationId,
}: EquipmentSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Only load all equipment when not searching
  const { data: allEquipment = [], isLoading: loadingAll } = useEquipment();

  // Server-side search when query exists
  const { data: searchData, isLoading: loadingSearch } =
    usePaginatedSearch<Equipment>(
      equipmentKeys.all(),
      "/equipment",
      searchTerm,
    );

  const isLoading = searchTerm ? loadingSearch : loadingAll;

  const { nearbyEquipment, otherEquipment } = useMemo(() => {
    const equipment = searchTerm ? (searchData?.data ?? []) : allEquipment;

    if (!locationId) {
      return {
        nearbyEquipment: [],
        otherEquipment: equipment,
      };
    }

    return {
      nearbyEquipment: equipment.filter((eq) => eq.levelId === locationId),
      otherEquipment: equipment.filter((eq) => eq.levelId !== locationId),
    };
  }, [searchTerm, searchData?.data, allEquipment, locationId]);

  const handleSelect = (equipment: Equipment) => {
    onChange(equipment);
    setOpen(false);
    setSearchTerm("");
  };

  const clearSelection = () => {
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <Label>Equipment</Label>

      {!value ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Wrench className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Select equipment</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      ) : (
        <div className="relative group">
          <EquipmentCard
            equipment={value}
            showLocation={true}
            interactive={false}
          />
          <button
            type="button"
            onClick={clearSelection}
            className="absolute top-2 right-2 h-8 w-8 p-0 rounded-md bg-surface/80 backdrop-blur-sm hover:bg-red-500/10 hover:border-red-500/30 border border-transparent transition-colors flex items-center justify-center"
          >
            <X className="h-4 w-4 text-muted-foreground group-hover:text-red-600 transition-colors" />
          </button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
          <DialogHeader className="px-6 pt-6 pb-0">
            <DialogTitle>Select Equipment</DialogTitle>
          </DialogHeader>

          <div className="px-6 py-3 shrink-0">
            <div className="flex items-center border rounded-md px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <Input
                placeholder="Search equipment..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 border-0 focus-visible:ring-0"
              />
            </div>
          </div>

          <div className="overflow-y-auto overflow-x-hidden px-6 pb-6 min-h-0 h-125">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
                <Loader2 className="h-6 w-6 animate-spin" />
                <p className="text-sm">
                  {searchTerm ? "Searching..." : "Loading equipment..."}
                </p>
              </div>
            ) : nearbyEquipment.length === 0 && otherEquipment.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <p className="text-sm">No equipment found</p>
              </div>
            ) : (
              <div className="space-y-6">
                {nearbyEquipment.length > 0 && (
                  <div>
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {searchTerm ? "Nearby Results" : "Nearby Equipment"}
                      </p>
                    </div>
                    <div className="space-y-3">
                      {nearbyEquipment.map((eq) => (
                        <button
                          key={eq.id}
                          type="button"
                          onClick={() => handleSelect(eq)}
                          className="w-full text-left"
                        >
                          <EquipmentCard
                            equipment={eq}
                            showLocation={true}
                            interactive={false}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {otherEquipment.length > 0 && (
                  <div>
                    {nearbyEquipment.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {searchTerm ? "Other Results" : "All Equipment"}
                        </p>
                      </div>
                    )}
                    <div className="space-y-3">
                      {otherEquipment.map((eq) => (
                        <button
                          key={eq.id}
                          type="button"
                          onClick={() => handleSelect(eq)}
                          className="w-full text-left"
                        >
                          <EquipmentCard
                            equipment={eq}
                            showLocation={true}
                            interactive={false}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
