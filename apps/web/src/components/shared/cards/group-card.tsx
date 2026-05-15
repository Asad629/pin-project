"use client";

import { shortTimeAgo } from "@/lib/utils";
import type { PinGroupListItem } from "@pin/contracts/entities";
import { ChevronRight, Layers } from "lucide-react";
import Link from "next/link";

interface GroupCardProps {
  group: PinGroupListItem;
}

export function GroupCard({ group }: GroupCardProps) {
  const hasPreviewPins = group.previewPins && group.previewPins.length > 0;
  const remainingCount =
    (group.pinCount ?? 0) - (group.previewPins?.length ?? 0);

  return (
    <Link
      href={`/pins/groups/${group.id}`}
      className="block p-3.5 rounded-xl bg-surface border border-border hover:border-border hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-[10px] bg-blue-500/10 flex items-center justify-center shrink-0">
          <Layers className="h-4 w-4 text-blue-600" />
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex-1 min-w-0">
            <h4 className="text-[15px] font-semibold text-foreground truncate leading-tight">
              {group.title}
            </h4>
            {group.description && (
              <p className="text-[13px] text-muted-foreground mt-0.5 truncate">
                {group.description}
              </p>
            )}
          </div>

          {group.pinCount !== undefined && (
            <div className="shrink-0">
              <span className="text-xs font-semibold text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded-[10px]">
                {group.pinCount}
              </span>
            </div>
          )}
        </div>

        <ChevronRight className="h-5 w-5 text-muted-foreground/70 shrink-0" />
      </div>
      {hasPreviewPins && (
        <div className="mt-3 pt-3 border-t border-border space-y-2">
          {group.previewPins!.map((pin) => (
            <div key={pin.id} className="flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-muted-foreground/70 shrink-0" />
              <span className="text-[13px] text-foreground flex-1 truncate">
                {pin.title}
              </span>
              <span className="text-xs text-muted-foreground shrink-0">
                {shortTimeAgo(pin.createdAt)}
              </span>
            </div>
          ))}
          {remainingCount > 0 && (
            <p className="text-xs text-muted-foreground ml-3">
              +{remainingCount} more
            </p>
          )}
        </div>
      )}
    </Link>
  );
}
