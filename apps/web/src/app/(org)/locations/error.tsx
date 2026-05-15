"use client";

import { Button } from "@/components/ui/button";
import { SidebarInset } from "@/components/ui/sidebar";
import { AlertCircle, Home, RefreshCw } from "lucide-react";
import { useEffect } from "react";

export default function LocationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Locations page error:", error);
  }, [error]);

  return (
    <SidebarInset>
      <div className="flex h-full items-center justify-center">
        <div className="mx-auto max-w-md text-center space-y-6 p-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-destructive/10 p-3">
              <AlertCircle className="size-8 text-destructive" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">
              Failed to load locations
            </h2>
            <p className="text-muted-foreground">
              {error.message ||
                "Unable to load locations data. Please try again."}
            </p>
            {error.digest && (
              <p className="text-xs text-muted-foreground">
                Error ID: {error.digest}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={reset} className="gap-2">
              <RefreshCw className="size-4" />
              Try again
            </Button>
            <Button
              variant="outline"
              onClick={() => (window.location.href = "/")}
              className="gap-2"
            >
              <Home className="size-4" />
              Go to dashboard
            </Button>
          </div>
        </div>
      </div>
    </SidebarInset>
  );
}
