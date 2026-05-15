import { StatusBadge } from "@/components/shared/badges/status-badge";
import { formatRecurrenceSummary } from "@/lib/recurring-utils";
import type { Pin } from "@pin/contracts/entities";
import { AlertTriangle, Layers, Lock, PauseCircle, Repeat } from "lucide-react";
import Link from "next/link";
import { StatusMenu } from "../status-menu";

interface PinHeaderProps {
  pin: Pin;
  onStatusChange: (status: string) => Promise<void>;
  onRecurringClick?: () => void;
  isUpdatingPin: boolean;
}

export function PinHeader({
  pin,
  onStatusChange,
  onRecurringClick,
  isUpdatingPin,
}: PinHeaderProps) {
  const hasRecurrence = pin.recurrence || pin.recurrenceTemplate;
  const recurrenceData = pin.recurrence || pin.recurrenceTemplate;
  const isSeriesPaused = !!recurrenceData?.pausedAt;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <StatusMenu
          pin={pin}
          onUpdateStatus={onStatusChange}
          disabled={!!pin.completion}
          isLoading={isUpdatingPin}
        >
          <StatusBadge status={pin.completion ? "COMPLETE" : pin.status} />
        </StatusMenu>
        {hasRecurrence && (
          <button
            onClick={onRecurringClick}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full transition-colors cursor-pointer ${
              isSeriesPaused
                ? "bg-orange-500/15 hover:bg-orange-500/20"
                : "bg-purple-500/15 hover:bg-purple-500/20"
            }`}
          >
            {isSeriesPaused ? (
              <PauseCircle className="w-3 h-3 text-orange-600" />
            ) : (
              <Repeat className="w-3 h-3 text-purple-600" />
            )}
            <span
              className={`text-xs font-medium ${
                isSeriesPaused ? "text-orange-600" : "text-purple-600"
              }`}
            >
              {isSeriesPaused ? "Paused • " : ""}
              {formatRecurrenceSummary(
                recurrenceData,
                !!pin.recurrenceTemplate,
                false,
                recurrenceData?.timezone || "America/New_York",
                pin.dueDateTime,
              )}
            </span>
          </button>
        )}
        {pin.pinGroup && (
          <Link
            href={`/pins/groups/${pin.pinGroup.id}`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-blue-500/15 hover:bg-blue-500/20 transition-colors cursor-pointer"
          >
            <Layers className="w-3 h-3 text-blue-600" />
            <span className="text-xs font-medium text-blue-600">
              {pin.pinGroup.title}
            </span>
          </Link>
        )}
        {pin.urgent && (
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-red-500/15">
            <AlertTriangle className="w-3 h-3 text-red-600" />
            <span className="text-xs font-medium text-red-600">
              High priority
            </span>
          </div>
        )}
        {pin.isPrivate && (
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-gray-700">
            <Lock className="w-3 h-3 text-gray-100" />
            <span className="text-xs font-medium text-white">Private</span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h1 className="text-xl font-semibold tracking-tight text-heading">
          {pin.title}
        </h1>
        {pin.description && (
          <p className="text-muted-foreground leading-relaxed">
            {pin.description}
          </p>
        )}
      </div>
    </>
  );
}
