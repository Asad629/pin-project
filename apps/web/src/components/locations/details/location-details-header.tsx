import { Badge } from "@/components/ui/badge";
import { getLevelName } from "@/lib/levels";
import type { LocationData } from "@pin/contracts/entities";
import { MapPin } from "lucide-react";

interface LocationDetailsHeaderProps {
  location: LocationData;
}

export function LocationDetailsHeader({
  location,
}: LocationDetailsHeaderProps) {
  return (
    <div className="flex items-center gap-4 py-4">
      <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
        <MapPin className="w-6 h-6 text-blue-600" />
      </div>
      <div className="min-w-0 flex-1">
        <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
          {location.name}
        </h1>
        {location.levelIds &&
          location.levelIds.length > 0 &&
          (location.levelIds.length === 1 ? (
            <p className="text-sm text-muted-foreground">
              {getLevelName(location.levelIds[0])}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {location.levelIds.map((levelId) => (
                <Badge key={levelId} variant="secondary" className="text-xs">
                  {getLevelName(levelId)}
                </Badge>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
