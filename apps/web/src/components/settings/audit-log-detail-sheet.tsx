"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { AuditLogEntry } from "@pin/contracts/entities";

interface AuditLogDetailSheetProps {
  entry: AuditLogEntry | null;
  onClose: () => void;
}

function formatLabel(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ") || "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <span className="text-sm text-muted-foreground shrink-0">{label}</span>
      <span className="text-sm text-right break-all">{value}</span>
    </div>
  );
}

export function AuditLogDetailSheet({
  entry,
  onClose,
}: AuditLogDetailSheetProps) {
  const data = entry?.data;
  const dataEntries = data
    ? Object.entries(data).filter(([, v]) => v !== undefined)
    : [];

  return (
    <Sheet open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{entry?.message}</SheetTitle>
          <SheetDescription>
            {entry
              ? new Date(entry.occurredAt).toLocaleString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })
              : ""}
          </SheetDescription>
        </SheetHeader>

        {entry && (
          <div className="flex flex-col gap-6 px-4 pb-6">
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Actor
              </h4>
              <div className="rounded-lg border p-3 space-y-0.5">
                <DataRow label="Name" value={entry.actorName} />
                <DataRow label="Email" value={entry.actorEmail} />
                {entry.ipAddress && (
                  <DataRow label="IP Address" value={entry.ipAddress} />
                )}
                {entry.userAgent && (
                  <DataRow label="User Agent" value={entry.userAgent} />
                )}
              </div>
            </section>

            <Separator />

            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Resource
              </h4>
              <div className="rounded-lg border p-3 space-y-0.5">
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-sm text-muted-foreground">Type</span>
                  <Badge variant="secondary">{entry.resource}</Badge>
                </div>
                <DataRow label="Action" value={entry.action} />
                {entry.resourceName && (
                  <DataRow label="Name" value={entry.resourceName} />
                )}
                {entry.resourceId && (
                  <div className="flex justify-between gap-4 py-1.5">
                    <span className="text-sm text-muted-foreground shrink-0">
                      ID
                    </span>
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono break-all">
                      {entry.resourceId}
                    </code>
                  </div>
                )}
              </div>
            </section>

            <Separator />

            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Data
              </h4>
              {dataEntries.length > 0 ? (
                <div className="rounded-lg border p-3 space-y-0.5">
                  {dataEntries.map(([key, value]) => (
                    <DataRow
                      key={key}
                      label={formatLabel(key)}
                      value={formatValue(value)}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No additional data recorded.
                </p>
              )}
            </section>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
