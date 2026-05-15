"use client";

import { AlertBox } from "@/components/shared/alert-box";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import { cn } from "@/lib/utils";
import type { EndSeriesRequest, SeriesEndType } from "@pin/contracts/series";
import { format } from "date-fns";
import { AlertCircle, Calendar as CalendarIcon } from "lucide-react";
import { useState } from "react";

interface EndSeriesFormProps {
  onSubmit: (params: EndSeriesRequest) => Promise<unknown>;
  isPending?: boolean;
  onBack: () => void;
  onClose: () => void;
}

export function EndSeriesForm({
  onSubmit,
  isPending = false,
  onBack,
  onClose,
}: EndSeriesFormProps) {
  const { showAlert } = useAlert();

  const [endType, setEndType] = useState<SeriesEndType>("immediately");
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [occurrences, setOccurrences] = useState<string>("");

  const handleSubmit = async () => {
    if (endType === "specific_date" && !endDate) {
      showAlert("Please select an end date", "destructive");
      return;
    }

    try {
      if (endType === "occurrences") {
        const num = parseInt(occurrences);
        if (!num || num < 1) {
          showAlert(
            "Please enter a valid number of occurrences",
            "destructive",
          );
          return;
        }
        await onSubmit({ endType, occurrencesCount: num });
      } else if (endType === "specific_date" && endDate) {
        await onSubmit({ endType, endDate: endDate.toISOString() });
      } else {
        await onSubmit({ endType });
      }

      showAlert("Series ended successfully", "default");
      onClose();
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to end series",
        "destructive",
      );
    }
  };

  const warningText = {
    immediately:
      "The series will stop immediately. No new instances will be created.",
    specific_date:
      "The series will continue until the selected date, then stop.",
    occurrences:
      "The series will continue for the specified number of occurrences, then stop.",
  }[endType];

  return (
    <div className="space-y-6">
      <AlertBox
        variant="warning"
        title="Ending this series"
        icon={
          <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        }
      >
        Existing pins will not be affected. Only future instance creation will
        stop.
      </AlertBox>

      <RadioGroup
        value={endType}
        onValueChange={(v) => setEndType(v as SeriesEndType)}
      >
        <div className="space-y-3">
          <label
            htmlFor="immediately"
            className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
          >
            <RadioGroupItem
              value="immediately"
              id="immediately"
              className="mt-0.5"
            />
            <div className="flex-1">
              <p className="font-medium text-sm">End Immediately</p>
              <p className="text-xs text-muted-foreground mt-1">
                Stop creating new instances right away
              </p>
            </div>
          </label>

          <div className="rounded-lg border">
            <label
              htmlFor="specific_date"
              className="flex items-start gap-3 p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <RadioGroupItem
                value="specific_date"
                id="specific_date"
                className="mt-0.5"
              />
              <div className="flex-1">
                <p className="font-medium text-sm">End After Specific Date</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Continue until a chosen date
                </p>
              </div>
            </label>
            {endType === "specific_date" && (
              <div className="px-4 pb-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full max-w-xs justify-start text-left font-normal",
                        !endDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate || undefined}
                      onSelect={(date) => setEndDate(date || null)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>

          <div className="rounded-lg border">
            <label
              htmlFor="occurrences"
              className="flex items-start gap-3 p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <RadioGroupItem
                value="occurrences"
                id="occurrences"
                className="mt-0.5"
              />
              <div className="flex-1">
                <p className="font-medium text-sm">
                  End After Number of Occurrences
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Continue for a specific number of instances
                </p>
              </div>
            </label>
            {endType === "occurrences" && (
              <div className="px-4 pb-4 space-y-2">
                <Label htmlFor="occurrences" className="text-xs">
                  Number of remaining occurrences
                </Label>
                <Input
                  id="occurrences"
                  type="number"
                  min="1"
                  value={occurrences}
                  onChange={(e) => setOccurrences(e.target.value)}
                  placeholder="e.g., 10"
                  className="max-w-xs"
                />
              </div>
            )}
          </div>
        </div>
      </RadioGroup>

      <AlertBox
        variant="info"
        icon={
          <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        }
      >
        {warningText}
      </AlertBox>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="outline" onClick={onBack} disabled={isPending}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isPending}
          variant="destructive"
        >
          {isPending && <Spinner className="h-4 w-4 mr-2" />}
          End Series
        </Button>
      </div>
    </div>
  );
}
