import { cn } from "@/lib/utils";

type TabId = "info" | "notes" | "pins" | "equipment";

interface Tab {
  id: TabId;
  label: string;
  count?: number;
}

interface LocationDetailsTabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  pinsCount?: number;
  equipmentCount?: number;
}

export function LocationDetailsTabs({
  activeTab,
  onTabChange,
  pinsCount,
  equipmentCount,
}: LocationDetailsTabsProps) {
  const tabs: Tab[] = [
    { id: "info", label: "Info", count: undefined },
    { id: "notes", label: "Notes", count: undefined },
    { id: "pins", label: "Pins", count: pinsCount },
    { id: "equipment", label: "Equipment", count: equipmentCount },
  ];

  return (
    <div className="flex gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
            activeTab === tab.id
              ? "border-gray-900 text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
          {tab.count !== undefined && tab.count > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-muted text-xs font-medium text-foreground">
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
