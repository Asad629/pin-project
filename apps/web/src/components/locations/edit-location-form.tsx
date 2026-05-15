"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import { getLevelName } from "@/lib/levels";
import type { LocationData } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  useLocationFilterOptions,
  useUpdateLocation,
} from "./hooks/use-locations";

interface EditLocationFormProps {
  location: LocationData;
}

export function EditLocationForm({ location }: EditLocationFormProps) {
  const router = useRouter();
  const { mutateAsync: updateLocation, isPending: isUpdating } =
    useUpdateLocation();
  const { data: filterOptions } = useLocationFilterOptions();
  const { showAlert } = useAlert();

  const NONE_VALUE = "__none__";
  const [building, setBuilding] = useState(location.building || "");

  const buildingOptions = useMemo(() => {
    const knownBuildings = filterOptions?.buildings ?? [];
    const current = location.building;
    if (current && !knownBuildings.includes(current)) {
      return [...knownBuildings, current].sort();
    }
    return knownBuildings;
  }, [filterOptions?.buildings, location.building]);

  const hasChanges = building !== (location.building || "");

  const handleSave = async () => {
    try {
      await updateLocation({
        id: location.id,
        data: {
          building: building || undefined,
        },
      });

      router.replace(`/locations/${location.id}`);
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to update location",
        "destructive",
      );
    }
  };

  const handleCancel = () => {
    if (
      hasChanges &&
      !confirm(
        "Are you sure you want to cancel? Any unsaved changes will be lost.",
      )
    ) {
      return;
    }
    router.replace(`/locations/${location.id}`);
  };

  return (
    <form className="space-y-6">
      <div className="bg-surface rounded-lg border p-6 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Location Name</Label>
            <Input value={location.name} disabled />
          </div>

          {location.levelIds && location.levelIds.length > 0 && (
            <div className="space-y-2">
              <Label>Levels</Label>
              <div className="flex flex-wrap gap-2 p-3 border border-input rounded-md bg-muted/30">
                {location.levelIds.map((levelId) => (
                  <Badge key={levelId} variant="secondary">
                    {getLevelName(levelId)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Building</Label>
            <Select
              value={building || NONE_VALUE}
              onValueChange={(val) =>
                setBuilding(val === NONE_VALUE ? "" : val)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select building (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE_VALUE}>
                  <span className="text-muted-foreground">None</span>
                </SelectItem>
                {buildingOptions.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          disabled={isUpdating}
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleSave}
          disabled={isUpdating || !hasChanges}
        >
          {isUpdating ? (
            <span className="inline-flex items-center gap-2">
              <Spinner className="h-4 w-4" />
              <span>Updating</span>
            </span>
          ) : (
            "Update Location"
          )}
        </Button>
      </div>
    </form>
  );
}
