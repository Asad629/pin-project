"use client";

import { CheckCircle2 } from "lucide-react";

interface ConfirmationViewProps {
  location: string;
}

export function ConfirmationView({ location }: ConfirmationViewProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h1 className="mb-2 text-xl font-semibold text-gray-900">
          Request Submitted
        </h1>
        <p className="mb-1 text-sm text-gray-600">
          Your request for <strong>{location}</strong> has been submitted.
        </p>
        <p className="text-sm text-gray-500">
          The facilities team has been notified and will follow up.
        </p>
        {/* safe to close — no session to maintain */}
        <p className="mt-6 text-xs text-gray-400">You can close this page.</p>
      </div>
    </div>
  );
}
