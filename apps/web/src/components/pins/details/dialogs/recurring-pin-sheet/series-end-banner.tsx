"use client";

import { AlertBox } from "@/components/shared/alert-box";
import { getSeriesEndStatus } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

interface SeriesEndBannerProps {
  endDateTime: string | null | undefined;
  timezone: string;
}

export function SeriesEndBanner({
  endDateTime,
  timezone,
}: SeriesEndBannerProps) {
  const status = getSeriesEndStatus(endDateTime, timezone);

  if (!status.hasEnded) {
    return null;
  }

  const title = status.isInPast ? "Series has ended" : "Series will end";
  const message = status.isInPast
    ? `No new instances created since ${status.formattedDate}`
    : `No new instances will be created after ${status.formattedDate}`;

  return (
    <AlertBox
      variant="error"
      title={title}
      titleClassName="font-semibold"
      icon={<AlertCircle className="h-4 w-4 text-red-600" />}
    >
      {message}
    </AlertBox>
  );
}
