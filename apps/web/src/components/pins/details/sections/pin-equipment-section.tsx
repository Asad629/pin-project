import { EquipmentCard } from "@/components/shared/cards/equipment-card";
import { InfoField } from "@/components/shared/info-field";
import { Button } from "@/components/ui/button";
import type { Pin } from "@pin/contracts/entities";
import { Wrench } from "lucide-react";
import { DetailSection } from "./detail-section";

interface PinEquipmentSectionProps {
  pin: Pin;
  onEditClick: () => void;
}

export function PinEquipmentSection({
  pin,
  onEditClick,
}: PinEquipmentSectionProps) {
  return (
    <DetailSection
      title="Equipment"
      headerClassName="text-muted-foreground font-normal"
      action={
        <Button size="sm" variant="ghost" onClick={onEditClick}>
          {pin.equipment ? "Edit" : "Add"}
        </Button>
      }
    >
      {pin.equipment ? (
        <EquipmentCard equipment={pin.equipment} />
      ) : (
        <InfoField
          icon={<Wrench className="w-5 h-5" />}
          color="orange"
          iconSize="md"
        >
          <span className="text-sm font-medium text-muted-foreground">
            No equipment linked
          </span>
        </InfoField>
      )}
    </DetailSection>
  );
}
