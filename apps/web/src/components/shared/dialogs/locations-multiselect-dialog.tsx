"use client";

import { useLocationsInfinite } from "@/components/locations/hooks/use-locations";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useDebouncedSearch } from "@/lib/hooks/use-debounced-search";
import type { Location } from "@pin/contracts/entities";
import { Building, MapPin, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

export interface SelectableLocation {
  id: string;
  name: string;
  building?: string | null;
}

interface LocationsMultiselectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSelection?: SelectableLocation[];
  onConfirm: (locationIds: string[]) => void | Promise<void>;
  isSubmitting?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
}

export function LocationsMultiselectDialog(
  props: LocationsMultiselectDialogProps,
) {
  // Re-mount the inner content each time the dialog opens so internal state
  // is reset from `initialSelection` without violating the no-setState-in-effect rule.
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open && <LocationsMultiselectDialogContent {...props} />}
    </Dialog>
  );
}

function LocationsMultiselectDialogContent({
  onOpenChange,
  initialSelection = [],
  onConfirm,
  isSubmitting = false,
  title = "Select Locations",
  description = "Choose one or more locations.",
  confirmLabel = "Save",
}: LocationsMultiselectDialogProps) {
  const { searchQuery, setSearchQuery, debouncedSearch } = useDebouncedSearch();
  const [selected, setSelected] = useState<Map<string, SelectableLocation>>(
    () => new Map(initialSelection.map((loc) => [loc.id, loc])),
  );

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useLocationsInfinite({}, debouncedSearch);

  const allLocations: Location[] = useMemo(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  const selectedList = useMemo(
    () =>
      Array.from(selected.values()).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    [selected],
  );

  const toggle = (loc: SelectableLocation) => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(loc.id)) next.delete(loc.id);
      else next.set(loc.id, loc);
      return next;
    });
  };

  const removeSelected = (id: string) => {
    setSelected((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  };

  const clearAll = () => setSelected(new Map());
  const clearSearch = () => setSearchQuery("");

  const handleConfirm = async () => {
    await onConfirm(Array.from(selected.keys()));
  };

  return (
    <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
      <DialogHeader className="px-6 pt-6 pb-0">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <div className="px-6 py-3 shrink-0 space-y-2">
        <div className="flex items-center border rounded-md px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-0 focus-visible:ring-0 px-0"
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="ml-2 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {selected.size} selected{" "}
            {allLocations.length > 0 && `· ${allLocations.length} shown`}
          </span>
          {selected.size > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-blue-600 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-2">
        {selectedList.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3 py-1.5">
              Selected ({selectedList.length})
            </div>
            <div className="space-y-1">
              {selectedList.map((loc) => (
                <div
                  key={`selected-${loc.id}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-blue-500/10"
                >
                  <Checkbox
                    checked
                    onCheckedChange={() => removeSelected(loc.id)}
                  />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground/70 shrink-0" />
                    <span className="text-sm font-medium text-foreground truncate">
                      {loc.name}
                    </span>
                    {loc.building && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Building className="h-3 w-3" />
                        {loc.building}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSelected(loc.id)}
                    className="p-1 rounded hover:bg-blue-500/20 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Remove ${loc.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-t mt-3" />
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : allLocations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MapPin className="h-12 w-12 text-muted-foreground/70 mb-3" />
            <p className="text-sm text-muted-foreground">
              {debouncedSearch
                ? "No locations found"
                : "No locations available"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {selectedList.length > 0 && (
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3 py-1.5">
                {debouncedSearch ? "Search Results" : "All Locations"}
              </div>
            )}
            {allLocations.map((loc) => {
              const isChecked = selected.has(loc.id);
              return (
                <label
                  key={loc.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors ${
                    isChecked ? "bg-blue-500/10" : "hover:bg-muted/50"
                  }`}
                >
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() =>
                      toggle({
                        id: loc.id,
                        name: loc.name,
                        building: loc.building ?? null,
                      })
                    }
                  />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground/70 shrink-0" />
                    <span className="text-sm font-medium text-foreground truncate">
                      {loc.name}
                    </span>
                    {loc.building && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Building className="h-3 w-3" />
                        {loc.building}
                      </span>
                    )}
                  </div>
                </label>
              );
            })}
            {hasNextPage && (
              <div className="flex justify-center py-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? (
                    <Spinner className="h-4 w-4" />
                  ) : (
                    "Load more"
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <DialogFooter className="px-6 py-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="button" onClick={handleConfirm} disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : confirmLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
