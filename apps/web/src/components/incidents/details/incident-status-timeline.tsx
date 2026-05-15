"use client";

import { SectionCard } from "@/components/shared/cards/section-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  INCIDENT_STATUS_CONFIG,
  INCIDENT_STATUS_ORDER,
} from "@/lib/constants/incident-status";
import type { IncidentStatus } from "@pin/contracts/incidents";
import { format } from "date-fns";
import {
  CheckCircle2,
  Circle,
  CornerUpLeft,
  Lock,
  MapPin,
  Radio,
} from "lucide-react";
import { useCallback, useState } from "react";

interface IncidentStatusTimelineProps {
  currentStatus: IncidentStatus;
  timestamps: {
    createdAt: string;
    dispatched?: string | null;
    onScene?: string | null;
    cleared?: string | null;
  };
  onChangeStatus: (status: IncidentStatus) => Promise<unknown>;
  isChangingStatus: boolean;
}

const TIMELINE_STEPS: IncidentStatus[] = INCIDENT_STATUS_ORDER;

const TIMESTAMP_MAP: Record<
  string,
  keyof IncidentStatusTimelineProps["timestamps"]
> = {
  OPEN: "createdAt",
  DISPATCHED: "dispatched",
  ON_SCENE: "onScene",
  CLEARED: "cleared",
  CLOSED: "cleared",
};

const TIMELINE_ICON_MAP: Record<IncidentStatus, React.ReactNode> = {
  OPEN: <Circle className="w-3.5 h-3.5" />,
  DISPATCHED: <Radio className="w-3.5 h-3.5" />,
  ON_SCENE: <MapPin className="w-3.5 h-3.5" />,
  CLEARED: <CheckCircle2 className="w-3.5 h-3.5" />,
  CLOSED: <Lock className="w-3.5 h-3.5" />,
};

const TIMELINE_DOT_COLOR: Record<IncidentStatus, string> = {
  OPEN: "bg-red-500",
  DISPATCHED: "bg-orange-500",
  ON_SCENE: "bg-purple-500",
  CLEARED: "bg-green-500",
  CLOSED: "bg-gray-500",
};

export function IncidentStatusTimeline({
  currentStatus,
  timestamps,
  onChangeStatus,
  isChangingStatus,
}: IncidentStatusTimelineProps) {
  const [revertDialogOpen, setRevertDialogOpen] = useState(false);

  const isClosed = currentStatus === "CLOSED";
  const effectiveIndex = isClosed
    ? TIMELINE_STEPS.length - 1
    : INCIDENT_STATUS_ORDER.indexOf(currentStatus);

  const previousStatus =
    effectiveIndex > 0 ? INCIDENT_STATUS_ORDER[effectiveIndex - 1] : null;

  const handleRevert = useCallback(async () => {
    if (!previousStatus) return;
    await onChangeStatus(previousStatus);
    setRevertDialogOpen(false);
  }, [previousStatus, onChangeStatus]);

  return (
    <>
      <SectionCard>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            Status Timeline
          </h3>
          {!isClosed && effectiveIndex > 0 && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 gap-1 text-muted-foreground"
              onClick={() => setRevertDialogOpen(true)}
              disabled={isChangingStatus}
            >
              <CornerUpLeft className="w-3.5 h-3.5" />
              Revert
            </Button>
          )}
        </div>
        <div className="flex flex-col">
          {TIMELINE_STEPS.map((status, index) => {
            const isActive = index <= effectiveIndex;
            const isCurrent = status === currentStatus;
            const timestampKey = TIMESTAMP_MAP[status];
            const timestamp = timestampKey ? timestamps[timestampKey] : null;
            const isLast = index === TIMELINE_STEPS.length - 1;

            return (
              <div key={status} className="flex items-start">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      isActive ? TIMELINE_DOT_COLOR[status] : "bg-muted"
                    }`}
                  >
                    {isActive && (
                      <span className="text-white">
                        {TIMELINE_ICON_MAP[status]}
                      </span>
                    )}
                  </div>
                  {!isLast && (
                    <div
                      className={`w-0.5 h-5 ${
                        isActive ? TIMELINE_DOT_COLOR[status] : "bg-muted"
                      }`}
                    />
                  )}
                </div>
                <div className="ml-3 pt-1 min-h-12">
                  <span
                    className={`text-sm ${
                      isCurrent
                        ? "font-semibold text-foreground"
                        : isActive
                          ? "text-foreground"
                          : "text-muted-foreground/70"
                    }`}
                  >
                    {INCIDENT_STATUS_CONFIG[status].label}
                  </span>
                  {timestamp && isActive && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {format(new Date(timestamp), "MMM d, h:mm a")}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <Dialog open={revertDialogOpen} onOpenChange={setRevertDialogOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Revert Status</DialogTitle>
            <DialogDescription>
              Go back to{" "}
              {previousStatus
                ? INCIDENT_STATUS_CONFIG[previousStatus].label
                : ""}
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRevertDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleRevert} disabled={isChangingStatus}>
              Revert
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
