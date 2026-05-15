import React from "react";
import * as DropdownMenu from "zeego/dropdown-menu";

interface StatusOption {
  value: string;
  label: string;
  icon: string;
  color: string;
  textColor: string;
}

interface StatusMenuProps {
  statusOptions: Record<string, StatusOption>;
  currentStatus?: string;
  onUpdateStatus: (status: string) => void;
  trigger: React.ReactElement;
  disabled?: boolean;
  isLoading?: boolean;
}

const StatusMenu = ({
  statusOptions,
  currentStatus,
  onUpdateStatus,
  trigger,
  disabled,
  isLoading,
}: StatusMenuProps) => {
  if (disabled || isLoading) {
    return trigger;
  }

  const getSystemIcon = (featherIcon: string): string => {
    const iconMap: Record<string, string> = {
      circle: "circle",
      loader: "arrow.clockwise",
      "alert-triangle": "exclamationmark.triangle",
      "x-circle": "xmark.circle",
      "check-circle": "checkmark.circle",
    };
    return iconMap[featherIcon] || "circle";
  };

  const availableOptions = Object.values(statusOptions).filter(
    (option) => option.value !== currentStatus,
  );

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Group>
          {availableOptions.map((option) => (
            <DropdownMenu.Item
              key={option.value}
              onSelect={() => onUpdateStatus(option.value)}
            >
              <DropdownMenu.ItemIcon
                ios={{
                  name: getSystemIcon(option.icon) as any,
                  paletteColors: [option.textColor],
                }}
                androidIconName={`ic_menu_${option.icon}`}
              />
              <DropdownMenu.ItemTitle>{option.label}</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default StatusMenu;
