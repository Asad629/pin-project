"use client";

import { AttachmentsSection } from "@/components/shared/attachments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile } from "@marsidev/react-turnstile";
import type { Media } from "@pin/contracts/entities";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

const CAPTCHA_EXPIRED_MESSAGE =
  "CAPTCHA expired. Please complete it again and resubmit.";

function publicFetch(
  publicSubmissionId: string,
  path: string,
  init?: RequestInit,
): Promise<Response> {
  return fetch(
    `${API_URL}/public/${encodeURIComponent(publicSubmissionId)}${path}`,
    {
      ...init,
      headers: {
        ...init?.headers,
      },
    },
  );
}

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional(),
  reporterEmail: z.string().min(1, "Email is required").email("Invalid email"),
  reporterName: z.string().min(1, "Name is required").max(100),
});

type FormData = z.infer<typeof formSchema>;

interface SubmissionFormProps {
  publicSubmissionId: string;
  locationId?: string;
  onSuccess: (result: {
    pinId: string;
    location: string;
    status: string;
  }) => void;
}

interface LocationData {
  id: string;
  name: string;
  building?: string;
}

export function SubmissionForm({
  publicSubmissionId,
  locationId,
  onSuccess,
}: SubmissionFormProps) {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationLoading, setLocationLoading] = useState(!!locationId);
  const [locationError, setLocationError] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationResults, setLocationResults] = useState<LocationData[]>([]);
  const [locationSearching, setLocationSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [media, setMedia] = useState<Media[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<
    { url: string; fileName: string; mimeType: string }[]
  >([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const handleTurnstileSuccess = useCallback((token: string) => {
    setTurnstileToken(token);
    setError((current) =>
      current === CAPTCHA_EXPIRED_MESSAGE ? null : current,
    );
  }, []);

  const handleTurnstileExpired = useCallback(() => {
    setTurnstileToken(null);
    setError(CAPTCHA_EXPIRED_MESSAGE);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (!locationId) return;

    async function fetchLocation() {
      try {
        const res = await publicFetch(
          publicSubmissionId,
          `/locations/${encodeURIComponent(locationId!)}`,
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        setLocation(data);
      } catch {
        setLocationError(true);
      } finally {
        setLocationLoading(false);
      }
    }

    fetchLocation();
  }, [locationId, publicSubmissionId]);

  useEffect(() => {
    if (locationId || location) return;

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!locationSearch.trim()) {
      setLocationResults([]);
      setLocationSearching(false);
      return;
    }

    setLocationSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await publicFetch(
          publicSubmissionId,
          `/locations?search=${encodeURIComponent(locationSearch.trim())}`,
        );
        if (!res.ok) throw new Error();
        setLocationResults(await res.json());
      } catch {
        setLocationResults([]);
      } finally {
        setLocationSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [locationId, location, locationSearch, publicSubmissionId]);

  const customUploader = useCallback(
    async (filesToUpload: File[]): Promise<Media[]> => {
      const presignedRes = await publicFetch(
        publicSubmissionId,
        "/media/presigned-urls",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            files: filesToUpload.map((f) => ({
              filename: f.name,
              contentType: f.type,
            })),
          }),
        },
      );

      if (!presignedRes.ok) throw new Error("Failed to get upload URLs");

      const presignedUrls = await presignedRes.json();

      await Promise.all(
        presignedUrls.map(
          async (
            url: { uploadUrl: string; uploadHeaders: Record<string, string> },
            i: number,
          ) => {
          const response = await fetch(url.uploadUrl, {
            method: "PUT",
            headers: url.uploadHeaders,
            body: filesToUpload[i],
          });

          if (!response.ok) {
            throw new Error(`Failed to upload ${filesToUpload[i].name}`);
          }
        }),
      );

      const mapped = presignedUrls.map(
        (
          u: {
            key: string;
            id: string;
            fileUrl: string;
            uploadHeaders: Record<string, string>;
          },
          i: number,
        ) => ({
          url: u.fileUrl,
          fileName: filesToUpload[i].name,
          mimeType: filesToUpload[i].type,
        }),
      );

      setUploadedFiles((prev) => [...prev, ...mapped]);

      return mapped;
    },
    [publicSubmissionId],
  );

  async function onSubmit(data: FormData) {
    if (!location) {
      setError("Please select a location");
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setError("Please complete the CAPTCHA");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await publicFetch(publicSubmissionId, "/pins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId: location.id,
          title: data.title,
          description: data.description || undefined,
          reporterEmail: data.reporterEmail || undefined,
          reporterName: data.reporterName || undefined,
          files: uploadedFiles.length > 0 ? uploadedFiles : undefined,
          turnstileToken: turnstileToken || "bypass",
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        const message =
          err?.message === "CAPTCHA verification failed"
            ? CAPTCHA_EXPIRED_MESSAGE
            : err?.message || "Submission failed";
        throw new Error(message);
      }

      const result = await res.json();
      onSuccess(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (locationId && locationLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gray-50">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (locationId && (locationError || !location)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-900">Invalid Link</p>
          <p className="mt-1 text-sm text-gray-500">
            This QR code may be expired or invalid. Please scan again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-start justify-center bg-gray-50 px-3 py-6 sm:p-4 sm:pt-16">
      <div className="w-full max-w-lg">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold text-gray-900">
            Report an Issue
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Submit a request and we&apos;ll take care of it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-xl bg-white p-4 sm:p-6 shadow-sm"
        >
          {/* Location */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">
              Location <span className="text-red-500">*</span>
            </Label>
            {location ? (
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-gray-500" />
                <span className="text-sm font-medium text-gray-900 flex-1">
                  {location.name}
                  {location.building && (
                    <span className="ml-1 font-normal text-gray-500">
                      — {location.building}
                    </span>
                  )}
                </span>
                {!locationId && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocation(null);
                      setLocationSearch("");
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ) : (
              <div className="relative">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search for a location..."
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300"
                  />
                </div>

                {locationSearching && (
                  <div className="absolute z-10 left-0 right-0 bg-white rounded-lg shadow-xl border p-4 mt-1">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                      <p className="text-sm text-gray-500">Searching...</p>
                    </div>
                  </div>
                )}

                {locationSearch.trim() &&
                  !locationSearching &&
                  locationResults.length > 0 && (
                    <div className="absolute z-10 left-0 right-0 bg-white rounded-lg shadow-xl border max-h-75 overflow-y-auto mt-1">
                      <div className="p-2">
                        {locationResults.map((loc) => (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => {
                              setLocation(loc);
                              setLocationSearch("");
                              setLocationResults([]);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-md transition-colors flex items-center gap-3"
                          >
                            <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                            <span className="text-sm font-medium truncate">
                              {loc.name}
                            </span>
                            {loc.building && (
                              <span className="text-sm text-gray-500 shrink-0">
                                {loc.building}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {locationSearch.trim() &&
                  !locationSearching &&
                  locationResults.length === 0 && (
                    <div className="absolute z-10 left-0 right-0 bg-white rounded-lg shadow-xl border p-4 mt-1">
                      <p className="text-sm text-gray-500 text-center">
                        No locations found
                      </p>
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-sm font-medium">
              Issue Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Water leak under kitchen sink"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-red-500">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the issue in detail..."
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Attachments */}
          <AttachmentsSection
            media={media}
            onUploadComplete={(newMedia) => {
              setMedia((prev) => [...prev, ...newMedia]);
            }}
            onRemove={(removed) => {
              setMedia((prev) => prev.filter((m) => m.id !== removed.id));
              setUploadedFiles((prev) =>
                prev.filter((f) => f.url !== removed.url),
              );
            }}
            customUploader={customUploader}
            label="Attachments"
            showDragDrop
            noContainer
            isEditMode
          />

          {/* Contact Info */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">
              Contact Info <span className="text-red-500">*</span>
            </Label>
            <p className="text-xs text-gray-500">
              We&apos;ll use this to send you status updates on your request.
            </p>
            <div className="grid grid-cols-1 gap-3 pt-1">
              <div className="space-y-1">
                <Input placeholder="Your name" {...register("reporterName")} />
                {errors.reporterName && (
                  <p className="text-xs text-red-500">
                    {errors.reporterName.message}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <Input
                  placeholder="Email address"
                  type="email"
                  {...register("reporterEmail")}
                />
                {errors.reporterEmail && (
                  <p className="text-xs text-red-500">
                    {errors.reporterEmail.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Turnstile */}
          {TURNSTILE_SITE_KEY && (
            <Turnstile
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={handleTurnstileSuccess}
              onExpire={handleTurnstileExpired}
              onError={handleTurnstileExpired}
            />
          )}

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-12 sm:h-10 text-base sm:text-sm"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Submit Request"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
