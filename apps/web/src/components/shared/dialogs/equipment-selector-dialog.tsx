"use client";

import { useEquipment } from "@/components/equipment/hooks/use-equipment";
import { EquipmentCard } from "@/components/shared/cards/equipment-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { usePaginatedSearch } from "@/lib/hooks";
import type { Equipment } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { Loader2, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface EquipmentSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (equipment: Equipment | null) => void;
  currentEquipment?: Equipment | null;
  locationId?: string;
}

export function EquipmentSelectorDialog({
  open,
  onOpenChange,
  onSelect,
  currentEquipment,
  locationId,
}: EquipmentSelectorDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Reset search when dialog closes
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setSearchTerm("");
      }, 0);
    }
  }, [open]);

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
    onSelect(equipment);
  };

  const handleRemove = () => {
    onSelect(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>
            {currentEquipment ? "Change Equipment" : "Link Equipment"}
          </DialogTitle>
          <DialogDescription>
            {currentEquipment
              ? "Select a different equipment or remove the current one."
              : "Select equipment to link to this pin."}
          </DialogDescription>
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

        {currentEquipment && (
          <div className="px-6 py-4 border-t shrink-0">
            <Button
              variant="destructive"
              onClick={handleRemove}
              className="w-full"
            >
              <X className="h-4 w-4 mr-2" />
              Remove Equipment
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
