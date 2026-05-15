"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EquipmentCondition } from "@pin/contracts/equipment";

interface ConditionSelectorProps {
  value: EquipmentCondition;
  onChange: (value: EquipmentCondition) => void;
  disabled?: boolean;
}

const conditionOptions: {
  value: EquipmentCondition;
  label: string;
  color: string;
}[] = [
  { value: "EXCELLENT", label: "Excellent", color: "bg-green-500" },
  { value: "GOOD", label: "Good", color: "bg-blue-500" },
  { value: "POOR", label: "Poor", color: "bg-orange-500" },
  { value: "OUT_OF_SERVICE", label: "Out of Service", color: "bg-red-500" },
];

export function ConditionSelector({
  value,
  onChange,
  disabled,
}: ConditionSelectorProps) {
  const selectedOption = conditionOptions.find((opt) => opt.value === value);

  return (
    <Select
      value={value}
      onValueChange={(val) => onChange(val as EquipmentCondition)}
      disabled={disabled}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select condition">
          {selectedOption && (
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${selectedOption.color}`} />
              <span>{selectedOption.label}</span>
            </div>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {conditionOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${option.color}`} />
              <span>{option.label}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
