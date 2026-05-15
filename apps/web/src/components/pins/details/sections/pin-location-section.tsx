import { InfoField } from "@/components/shared/info-field";
import { MapPreview } from "@/components/shared/map/map-preview";
import { Button } from "@/components/ui/button";
import { getLevelName } from "@/lib/levels";
import type { Pin } from "@pin/contracts/entities";
import { ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import { DetailSection } from "./detail-section";

interface PinLocationSectionProps {
  pin: Pin;
  onEditClick: () => void;
}

export function PinLocationSection({
  pin,
  onEditClick,
}: PinLocationSectionProps) {
  if (!pin.location && !pin.levelId && !pin.coordinates) {
    return null;
  }

  return (
    <DetailSection
      title="Location"
      headerClassName="text-muted-foreground font-normal"
      action={
        <Button size="sm" variant="ghost" onClick={onEditClick}>
          Edit
        </Button>
      }
    >
      {pin.location ? (
        <Link
          href={`/locations/${pin.location.id}`}
          className="flex items-center justify-between hover:bg-muted/50 -mx-4 px-4 py-2 rounded-lg transition-colors"
        >
          <InfoField
            icon={<MapPin className="w-5 h-5" />}
            color="blue"
            iconSize="md"
          >
            <span className="text-sm font-medium text-blue-600 block">
              {pin.location.name}
            </span>
            {pin.levelId && (
              <span className="text-xs text-muted-foreground">
                {getLevelName(pin.levelId)}
              </span>
            )}
          </InfoField>
          <ChevronRight className="w-5 h-5 text-muted-foreground/70" />
        </Link>
      ) : (
        <InfoField
          icon={<MapPin className="w-5 h-5" />}
          color="blue"
          iconSize="md"
        >
          <span className="text-sm font-medium text-foreground block">
            Unspecified
          </span>
          {pin.levelId && (
            <span className="text-xs text-muted-foreground">
              {getLevelName(pin.levelId)}
            </span>
          )}
        </InfoField>
      )}
      {pin.coordinates && pin.levelId && (
        <div className="mt-3">
          <MapPreview
            key={pin.department?.id || "no-dept"}
            coordinates={pin.coordinates}
            levelId={pin.levelId}
            marker={{ type: "pin", department: pin.department }}
          />
        </div>
      )}
    </DetailSection>
  );
}
