import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { MediaItem } from "@/components/shared/media/media-item";
import { formatDurationFromMinutes } from "@/lib/analytics-utils";
import { formatDateAtTime, getFullName } from "@/lib/utils";
import type { Media, PinCompletion } from "@pin/contracts/entities";
import { Clock } from "lucide-react";

interface CompletionSectionProps {
  completion: PinCompletion;
  allMediaItems: Media[];
  onMediaClick: (index: number) => void;
}

export function CompletionSection({
  completion,
  allMediaItems,
  onMediaClick,
}: CompletionSectionProps) {
  const hasMedia = completion.media && completion.media.length > 0;

  return (
    <div className="bg-surface rounded-lg border-2 border-green-500 p-6 space-y-4">
      <h3 className="text-sm font-semibold text-green-800 dark:text-green-300">
        Completion Details
      </h3>

      {/* User and date */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UserAvatar user={completion.completedBy} size={40} />
          <div>
            <p className="text-sm font-medium text-foreground">
              {completion.completedBy
                ? getFullName(completion.completedBy)
                : "Unknown"}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDateAtTime(completion.completedAt)}
            </p>
          </div>
        </div>
        {completion.totalTimeMinutes && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/50 border border-border">
            <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-sm font-medium text-foreground">
              {formatDurationFromMinutes(completion.totalTimeMinutes)}
            </span>
          </div>
        )}
      </div>

      {/* Notes */}
      {completion.noteContent && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Notes
          </p>
          <div className="bg-muted/50 rounded-lg p-4 min-h-20 overflow-hidden">
            <p className="text-sm text-foreground whitespace-pre-wrap wrap-break-word">
              {completion.noteContent}
            </p>
          </div>
        </div>
      )}

      {/* Attachments */}
      {hasMedia && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Attachments
          </p>
          <div className="grid grid-cols-4 gap-2">
            {completion.media.map((media) => {
              const isImageOrVideo =
                media.mimeType?.startsWith("image/") ||
                media.mimeType?.startsWith("video/");
              const mediaIndex = isImageOrVideo
                ? allMediaItems.findIndex((m) => m.id === media.id)
                : -1;

              return (
                <div
                  key={media.id}
                  className="aspect-square rounded-lg overflow-hidden bg-muted"
                >
                  <MediaItem
                    media={media}
                    onClick={() => {
                      if (isImageOrVideo && mediaIndex >= 0) {
                        onMediaClick(mediaIndex);
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
