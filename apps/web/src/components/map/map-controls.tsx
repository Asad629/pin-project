"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { ChevronDown, MapPin, Package, RefreshCw, Wrench } from "lucide-react";
import { FaShieldAlt } from "react-icons/fa";
import type { MapViewMode } from "./hooks/useMappedinIntegration";

interface Level {
  id: string;
  name: string;
}

const VIEW_MODE_OPTIONS: {
  value: MapViewMode;
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: "pins", label: "Pins", icon: <MapPin className="h-4 w-4" /> },
  {
    value: "equipment",
    label: "Equipment",
    icon: <Wrench className="h-4 w-4" />,
  },
  {
    value: "incidents",
    label: "Incidents",
    icon: <FaShieldAlt className="h-3.5 w-3.5" />,
  },
  {
    value: "inventory",
    label: "Inventory",
    icon: <Package className="h-4 w-4" />,
  },
];

interface MapControlsProps {
  selectedLevel: string;
  levels: Level[];
  onLevelChange: (levelId: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  isLoading: boolean;
  totalCount: number;
  viewMode: MapViewMode;
  onViewModeChange: (mode: MapViewMode) => void;
  hasIncidentAccess: boolean;
  filterSlot: React.ReactNode;
}

export function MapControls({
  selectedLevel,
  levels,
  onLevelChange,
  onRefresh,
  isRefreshing,
  isLoading,
  totalCount,
  viewMode,
  onViewModeChange,
  hasIncidentAccess,
  filterSlot,
}: MapControlsProps) {
  const activeOption =
    VIEW_MODE_OPTIONS.find((o) => o.value === viewMode) ?? VIEW_MODE_OPTIONS[0];
  const availableOptions = hasIncidentAccess
    ? VIEW_MODE_OPTIONS
    : VIEW_MODE_OPTIONS.filter((o) => o.value !== "incidents");

  return (
    <div className="bg-surface rounded-lg border shadow-lg p-3">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center justify-center h-7 min-w-7 px-2 rounded-full bg-gray-900 text-white text-xs font-semibold tabular-nums">
          {isLoading ? <Spinner className="h-3 w-3" /> : totalCount}
        </span>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 min-w-35 justify-between"
            >
              <span className="flex items-center gap-2">
                {activeOption.icon}
                {activeOption.label}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-44 p-1" align="start">
            {availableOptions.map((option) => {
              const isActive = viewMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onViewModeChange(option.value)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/50",
                  )}
                >
                  {option.icon}
                  {option.label}
                </button>
              );
            })}
          </PopoverContent>
        </Popover>

        {filterSlot}

        <Select value={selectedLevel} onValueChange={onLevelChange}>
          <SelectTrigger className="w-45 h-9">
            <SelectValue placeholder="Select level" />
          </SelectTrigger>
          <SelectContent>
            {levels.map((level) => (
              <SelectItem key={level.id} value={level.id}>
                {level.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          onClick={onRefresh}
          disabled={isRefreshing}
          variant="outline"
          size="sm"
          className="h-9"
        >
          {isRefreshing ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
