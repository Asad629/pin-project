"use client";

import { AllInstancesView } from "@/components/pins/details/dialogs/recurring-pin-sheet/all-instances-view";
import { CancelInstanceForm } from "@/components/pins/details/dialogs/recurring-pin-sheet/cancel-instance-form";
import { SeriesEndBanner } from "@/components/pins/details/dialogs/recurring-pin-sheet/series-end-banner";
import {
  CloneSeriesForm,
  DeleteSeriesForm,
  EditScheduleForm,
  EndSeriesForm,
} from "@/components/series/forms";
import { useSeriesDetails } from "@/components/series/hooks/use-series-details";
import { SeriesScheduleSummary } from "@/components/series/series-schedule-summary";
import { AlertBox } from "@/components/shared/alert-box";
import { GroupSelectorContent } from "@/components/shared/group-selector-content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useHasPermission } from "@/hooks/use-auth-access";
import { isPinOverdue } from "@/lib/due-date-utils";
import { formatRecurrenceSummary } from "@/lib/recurring-utils";
import { useAuthStore } from "@/lib/stores/auth-store";
import { formatDateAtTime, getSeriesEndStatus } from "@/lib/utils";
import type {
  Pin,
  PinRecurrenceData,
  RecurringSeries,
} from "@pin/contracts/entities";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  Edit2,
  Eye,
  Layers,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface BaseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  autoOpenAllInstances?: boolean;
}

interface PinModeProps extends BaseProps {
  pin: Pin;
  series?: never;
}

interface SeriesModeProps extends BaseProps {
  series: RecurringSeries;
  pin?: never;
}

export type SeriesManagementSheetProps = PinModeProps | SeriesModeProps;

type View =
  | "main"
  | "all-instances"
  | "end-series"
  | "delete-series"
  | "cancel-instance"
  | "edit-schedule"
  | "clone-series"
  | "manage-group";

export function SeriesManagementSheet(props: SeriesManagementSheetProps) {
  const { open, onOpenChange, autoOpenAllInstances = false } = props;
  const isPinMode = "pin" in props && !!props.pin;
  const pin = isPinMode ? props.pin : undefined;
  const seriesData = !isPinMode ? props.series : undefined;

  const [currentView, setCurrentView] = useState<View>(
    autoOpenAllInstances ? "all-instances" : "main",
  );

  const router = useRouter();
  const canDelete = useHasPermission("pins.delete");
  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";

  const recurrence = pin ? pin.recurrenceTemplate || pin.recurrence : undefined;
  const recurrenceId = recurrence?.id || seriesData?.id || "";
  const recurrenceForDisplay: PinRecurrenceData | undefined =
    recurrence || (seriesData as unknown as PinRecurrenceData);

  const {
    series: fetchedSeries,
    pauseSeries,
    resumeSeries,
    isPausingSeries,
    isResumingSeries,
    updateSchedule,
    isUpdatingSchedule,
    cloneSeries,
    isCloningSerues,
    endSeries,
    isEndingSeries,
    deleteSeries,
    isDeletingSeries,
    setGroup,
  } = useSeriesDetails(recurrenceId);

  const isParentPin = pin ? !!pin.recurrenceTemplate : true;
  const isInstanceCancelled = pin?.status === "CANCELLED";
  const isInstanceCompleted = pin
    ? pin.status === "COMPLETE" || !!pin.completion
    : false;
  const isCancelInstanceDisabled =
    isInstanceCancelled || isInstanceCompleted || isParentPin;

  const seriesEndDateTime = recurrence?.endDateTime || seriesData?.endDateTime;
  const seriesPausedAt = recurrence?.pausedAt || seriesData?.pausedAt;
  const seriesActive = recurrence?.active ?? seriesData?.active ?? true;
  const seriesNextOccurrence =
    recurrence?.nextOccurrence || seriesData?.nextOccurrence;

  const isSeriesEnded = !!seriesEndDateTime;
  const isSeriesPaused = !!seriesPausedAt;
  const isSeriesInactive = !seriesActive;

  const title = pin?.title || seriesData?.title || "";
  const pinGroupData =
    fetchedSeries?.pinGroup || pin?.pinGroup || seriesData?.pinGroup;

  const scheduleSummary = formatRecurrenceSummary(
    recurrenceForDisplay,
    isParentPin,
    true,
    tenantTimezone,
    pin?.dueDateTime,
  );

  const instanceDate = pin?.dueDateTime
    ? formatDateAtTime(pin.dueDateTime)
    : "No due date";

  const cloneSource = pin || seriesData;

  const handleViewChange = (view: View) => setCurrentView(view);
  const handleBack = () => setCurrentView("main");
  const handleClose = () => {
    setCurrentView("main");
    onOpenChange(false);
  };

  const handlePauseResume = async () => {
    if (isSeriesEnded || isSeriesInactive || !recurrenceId) return;
    try {
      if (isSeriesPaused) {
        await resumeSeries();
      } else {
        await pauseSeries();
      }
    } catch (error) {
      console.error("Failed to pause/resume series:", error);
    }
  };

  if (!recurrenceForDisplay) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={`w-full sm:w-175 md:w-200 lg:w-225 p-0 ${
          currentView === "all-instances"
            ? "flex flex-col overflow-hidden"
            : "overflow-y-auto"
        }`}
      >
        {currentView === "main" && (
          <>
            <SheetHeader className="px-6 py-6 border-b">
              <SheetTitle className="text-xl">Recurring Pin Options</SheetTitle>
              <SheetDescription className="text-base mt-1">
                Manage this recurring pin
              </SheetDescription>
            </SheetHeader>

            <div className="p-6 space-y-6">
              <SeriesScheduleSummary
                title={title}
                scheduleSummary={scheduleSummary}
                nextOccurrence={seriesNextOccurrence}
                endDateTime={seriesEndDateTime}
                isEnded={isSeriesEnded}
                isPaused={isSeriesPaused}
                isInactive={isSeriesInactive}
                occurrenceCount={fetchedSeries?.occurrenceCount}
                instanceCounts={fetchedSeries?.instanceCounts}
                instanceDue={
                  pin?.dueDateTime
                    ? {
                        dueDateTime: pin.dueDateTime,
                        isOverdue: isPinOverdue(
                          pin.dueDateTime,
                          isInstanceCompleted || isInstanceCancelled,
                          tenantTimezone,
                        ),
                      }
                    : undefined
                }
              />

              <SeriesEndBanner
                endDateTime={seriesEndDateTime}
                timezone={tenantTimezone}
              />

              {/* This Instance — pin mode only */}
              {isPinMode && pin && (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        This Instance
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {instanceDate}
                      </Badge>
                    </div>

                    {isInstanceCancelled ? (
                      <div className="rounded-lg border bg-muted p-3 text-center">
                        <p className="text-sm text-muted-foreground">
                          Instance cancelled
                        </p>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => handleViewChange("cancel-instance")}
                        disabled={isCancelInstanceDisabled}
                      >
                        <X className="h-4 w-4 mr-2 text-destructive" />
                        Cancel Instance
                      </Button>
                    )}

                    {isCancelInstanceDisabled && !isInstanceCancelled && (
                      <AlertBox
                        variant="warning"
                        icon={
                          <AlertCircle className="h-4 w-4 text-amber-600" />
                        }
                      >
                        {isInstanceCompleted
                          ? "This instance is already completed"
                          : "Cannot cancel the parent pin. Cancel individual instances instead."}
                      </AlertBox>
                    )}
                  </div>

                  <Separator />
                </>
              )}

              {/* Manage Series Section */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Manage Series
                </p>

                <div className="space-y-2">
                  {/* View Series Details — pin mode only */}
                  {isPinMode && (
                    <OptionCard
                      icon={Eye}
                      iconColor="text-blue-600 dark:text-blue-400"
                      iconBg="bg-blue-500/15"
                      title="View Series Details"
                      description="Open the full series detail page"
                      onClick={() => {
                        onOpenChange(false);
                        router.push(`/pins/series/${recurrenceId}`);
                      }}
                    />
                  )}

                  <OptionCard
                    icon={Calendar}
                    iconColor="text-blue-600 dark:text-blue-400"
                    iconBg="bg-blue-500/15"
                    title="View All Instances"
                    description="See all occurrences in this series"
                    onClick={() => handleViewChange("all-instances")}
                  />

                  <OptionCard
                    icon={Edit2}
                    iconColor="text-blue-600 dark:text-blue-400"
                    iconBg="bg-blue-500/15"
                    title="Edit Schedule"
                    description="Change time or due date"
                    onClick={() => handleViewChange("edit-schedule")}
                  />

                  <OptionCard
                    icon={RefreshCw}
                    iconColor="text-green-600 dark:text-green-400"
                    iconBg="bg-green-500/15"
                    title="Clone Series"
                    description="Create a copy with same settings"
                    onClick={() => handleViewChange("clone-series")}
                  />

                  <OptionCard
                    icon={Layers}
                    iconColor="text-purple-600 dark:text-purple-400"
                    iconBg="bg-purple-500/15"
                    title="Manage Group"
                    description={
                      pinGroupData ? pinGroupData.title : "Series not in group"
                    }
                    onClick={() => handleViewChange("manage-group")}
                  />

                  <OptionCard
                    icon={isSeriesPaused ? PlayCircle : PauseCircle}
                    iconColor={
                      isSeriesEnded || isSeriesInactive
                        ? "text-muted-foreground"
                        : isSeriesPaused
                          ? "text-green-600 dark:text-green-400"
                          : "text-orange-600 dark:text-orange-400"
                    }
                    iconBg={
                      isSeriesEnded || isSeriesInactive
                        ? "bg-muted"
                        : isSeriesPaused
                          ? "bg-green-500/15"
                          : "bg-orange-500/15"
                    }
                    title={
                      isPausingSeries
                        ? "Pausing..."
                        : isResumingSeries
                          ? "Resuming..."
                          : isSeriesPaused
                            ? "Resume Series"
                            : "Pause Series"
                    }
                    description={
                      isSeriesEnded || isSeriesInactive
                        ? "Series is ended"
                        : isSeriesPaused
                          ? "Continue creating new instances"
                          : "Temporarily stop new instances"
                    }
                    onClick={handlePauseResume}
                    disabled={
                      isSeriesEnded ||
                      isSeriesInactive ||
                      isPausingSeries ||
                      isResumingSeries
                    }
                  />

                  <OptionCard
                    icon={X}
                    iconColor={
                      isSeriesEnded
                        ? "text-muted-foreground"
                        : "text-red-600 dark:text-red-400"
                    }
                    iconBg={isSeriesEnded ? "bg-muted" : "bg-red-500/15"}
                    title="End Series"
                    description={
                      isSeriesEnded && seriesEndDateTime
                        ? `Series ends ${getSeriesEndStatus(seriesEndDateTime, tenantTimezone).formattedShortDate}`
                        : "Stop creating new instances"
                    }
                    onClick={() => handleViewChange("end-series")}
                    disabled={isSeriesEnded}
                  />

                  {canDelete && (
                    <OptionCard
                      icon={Trash2}
                      iconColor={
                        isSeriesEnded
                          ? "text-red-600 dark:text-red-400"
                          : "text-muted-foreground"
                      }
                      iconBg={isSeriesEnded ? "bg-red-500/15" : "bg-muted"}
                      title="Delete Series"
                      description={
                        isSeriesEnded
                          ? "Permanently remove this series"
                          : "Series must be ended before deleting"
                      }
                      onClick={() => handleViewChange("delete-series")}
                      disabled={!isSeriesEnded}
                    />
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {currentView === "all-instances" && (
          <SubView title="All Instances" onBack={handleBack} fillHeight>
            <AllInstancesView
              pin={pin}
              recurrenceId={!pin ? recurrenceId : undefined}
              onClose={handleClose}
            />
          </SubView>
        )}

        {currentView === "end-series" && (
          <SubView title="End Series" onBack={handleBack}>
            <EndSeriesForm
              onSubmit={endSeries}
              isPending={isEndingSeries}
              onBack={handleBack}
              onClose={handleClose}
            />
          </SubView>
        )}

        {currentView === "delete-series" && (
          <SubView title="Delete Series" onBack={handleBack}>
            <DeleteSeriesForm
              onSubmit={deleteSeries}
              isPending={isDeletingSeries}
              onBack={handleBack}
              onClose={() => {
                handleClose();
                router.push("/pins/series");
              }}
            />
          </SubView>
        )}

        {currentView === "cancel-instance" && pin && (
          <SubView title="Cancel Instance" onBack={handleBack}>
            <CancelInstanceForm
              pin={pin}
              onBack={handleBack}
              onClose={handleClose}
            />
          </SubView>
        )}

        {currentView === "edit-schedule" && (
          <SubView title="Edit Schedule" onBack={handleBack}>
            <EditScheduleForm
              recurrenceData={recurrenceForDisplay}
              occurrenceCount={fetchedSeries?.occurrenceCount}
              isParent={isParentPin}
              onSubmit={updateSchedule}
              isPending={isUpdatingSchedule}
              onBack={handleBack}
              onClose={handleClose}
            />
          </SubView>
        )}

        {currentView === "clone-series" && cloneSource && (
          <SubView title="Clone Series" onBack={handleBack}>
            <CloneSeriesForm
              source={cloneSource}
              recurrenceData={recurrenceForDisplay}
              isParent={isParentPin}
              onSubmit={cloneSeries}
              isPending={isCloningSerues}
              onBack={handleBack}
              onClose={handleClose}
            />
          </SubView>
        )}

        {currentView === "manage-group" && (
          <SubView title="Manage Group" onBack={handleBack}>
            <GroupSelectorContent
              currentGroupId={pinGroupData?.id}
              onSelect={(group) => {
                setGroup(group?.id || null);
                handleBack();
              }}
            />
          </SubView>
        )}
      </SheetContent>
    </Sheet>
  );
}

function SubView({
  title,
  onBack,
  children,
  fillHeight = false,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
  fillHeight?: boolean;
}) {
  return (
    <>
      <SheetHeader className="px-6 py-6 border-b shrink-0">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-12 w-12 p-0 hover:bg-muted"
          >
            <ChevronLeft className="size-7" />
          </Button>
          <SheetTitle className="text-xl">{title}</SheetTitle>
        </div>
      </SheetHeader>
      <div
        className={
          fillHeight ? "px-6 pb-6 pt-2 flex-1 min-h-0 flex flex-col" : "p-6"
        }
      >
        {children}
      </div>
    </>
  );
}

interface OptionCardProps {
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
  onClick: () => void;
  disabled?: boolean;
}

function OptionCard({
  icon: Icon,
  iconColor,
  iconBg,
  title,
  description,
  onClick,
  disabled = false,
}: OptionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-left"
    >
      <div
        className={`h-10 w-10 rounded-lg ${iconBg} flex items-center justify-center shrink-0`}
      >
        <Icon className={`h-5 w-5 ${iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{description}</p>
      </div>
      <ChevronLeft className="h-4 w-4 text-muted-foreground rotate-180" />
    </button>
  );
}
