"use client";

import { ConfirmationView } from "@/components/request/confirmation-view";
import { SubmissionForm } from "@/components/request/submission-form";
import { isPublicSubmissionId } from "@pin/contracts/public-pins";
import { use, useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

interface RequestPageProps {
  params: Promise<{ publicSubmissionId: string }>;
  searchParams: Promise<{ loc?: string }>;
}

interface SubmissionResult {
  pinId: string;
  location: string;
  status: string;
}

export default function RequestPage({
  params,
  searchParams,
}: RequestPageProps) {
  const { publicSubmissionId } = use(params);
  const { loc } = use(searchParams);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [tenantValid, setTenantValid] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isPublicSubmissionId(publicSubmissionId)) {
      setTenantValid(false);
      return;
    }

    fetch(
      `${API_URL}/public/${encodeURIComponent(publicSubmissionId)}/locations?search=`,
    )
      .then((res) => setTenantValid(res.ok))
      .catch(() => setTenantValid(false));
  }, [publicSubmissionId]);

  if (tenantValid === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gray-50">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
      </div>
    );
  }

  if (!tenantValid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-900">Invalid Link</p>
          <p className="mt-1 text-sm text-gray-500">
            This link is not valid. Please check the URL and try again.
          </p>
        </div>
      </div>
    );
  }

  if (result) {
    return <ConfirmationView location={result.location} />;
  }

  return (
    <SubmissionForm
      publicSubmissionId={publicSubmissionId}
      locationId={loc}
      onSuccess={setResult}
    />
  );
}
