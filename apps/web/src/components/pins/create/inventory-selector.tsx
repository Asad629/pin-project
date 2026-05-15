"use client";

import { useInventory } from "@/components/inventory/hooks/use-inventory";
import { InventoryCard } from "@/components/shared/cards/inventory-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePaginatedSearch } from "@/lib/hooks";
import type { Inventory } from "@pin/contracts/entities";
import { inventoryKeys } from "@pin/query-keys";
import { ChevronRight, Loader2, Package, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

interface InventorySelectorProps {
  value: Inventory | null;
  onChange: (inventory: Inventory | null) => void;
  locationId?: string;
}

export function InventorySelector({
  value,
  onChange,
  locationId,
}: InventorySelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: allInventory = [], isLoading: loadingAll } = useInventory();
  const { data: searchData, isLoading: loadingSearch } =
    usePaginatedSearch<Inventory>(
      inventoryKeys.all(),
      "/inventory",
      searchTerm,
    );

  const isLoading = searchTerm ? loadingSearch : loadingAll;

  const { nearbyInventory, otherInventory } = useMemo(() => {
    const inventory = searchTerm ? (searchData?.data ?? []) : allInventory;

    if (!locationId) {
      return {
        nearbyInventory: [],
        otherInventory: inventory,
      };
    }

    return {
      nearbyInventory: inventory.filter((inv) => inv.levelId === locationId),
      otherInventory: inventory.filter((inv) => inv.levelId !== locationId),
    };
  }, [searchTerm, searchData?.data, allInventory, locationId]);

  const handleSelect = (inventory: Inventory) => {
    onChange(inventory);
    setOpen(false);
    setSearchTerm("");
  };

  const clearSelection = () => {
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <Label>Inventory</Label>

      {!value ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Package className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Select inventory</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      ) : (
        <div className="relative group">
          <InventoryCard
            inventory={value}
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
            <DialogTitle>Select Inventory</DialogTitle>
          </DialogHeader>

          <div className="px-6 py-3 shrink-0">
            <div className="flex items-center border rounded-md px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <Input
                placeholder="Search inventory..."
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
                  {searchTerm ? "Searching..." : "Loading inventory..."}
                </p>
              </div>
            ) : nearbyInventory.length === 0 && otherInventory.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <p className="text-sm">No inventory found</p>
              </div>
            ) : (
              <div className="space-y-6">
                {nearbyInventory.length > 0 && (
                  <div>
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {searchTerm ? "Nearby Results" : "Nearby Inventory"}
                      </p>
                    </div>
                    <div className="space-y-3">
                      {nearbyInventory.map((inv) => (
                        <button
                          key={inv.id}
                          type="button"
                          onClick={() => handleSelect(inv)}
                          className="w-full text-left"
                        >
                          <InventoryCard
                            inventory={inv}
                            showLocation={true}
                            interactive={false}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {otherInventory.length > 0 && (
                  <div>
                    {nearbyInventory.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {searchTerm ? "Other Results" : "All Inventory"}
                        </p>
                      </div>
                    )}
                    <div className="space-y-3">
                      {otherInventory.map((inv) => (
                        <button
                          key={inv.id}
                          type="button"
                          onClick={() => handleSelect(inv)}
                          className="w-full text-left"
                        >
                          <InventoryCard
                            inventory={inv}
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
