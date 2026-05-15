import { clsx, type ClassValue } from "clsx";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { twMerge } from "tailwind-merge";

dayjs.extend(utc);
dayjs.extend(timezone);

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | null | undefined): string | null {
  if (!date) return null;
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateAtTime(
  date: string | null | undefined,
): string | null {
  if (!date) return null;
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Parse a date string and convert to tenant's timezone for display
 * Server stores dates as UTC (with 'Z' suffix), we convert to tenant TZ
 */
export function parseTenantDate(dateString: string, timezone: string) {
  // Parse as UTC, then convert to tenant timezone
  return dayjs.utc(dateString).tz(timezone);
}

/**
 * Get series end status and formatted messages
 */
export function getSeriesEndStatus(
  endDateTime: string | null | undefined,
  timezone: string,
) {
  if (!endDateTime) {
    return { hasEnded: false, isInPast: false, isFuture: false };
  }

  const endDate = parseTenantDate(endDateTime, timezone);
  const now = dayjs().tz(timezone);
  const isInPast = endDate.isBefore(now);

  return {
    hasEnded: true,
    isInPast,
    isFuture: !isInPast,
    endDate,
    formattedDate: endDate.format("MMM D, YYYY h:mm A"),
    formattedShortDate: endDate.format("MMM D, YYYY"),
  };
}

export function getFullName(person: {
  firstName: string;
  lastName: string;
}): string {
  return `${person.firstName} ${person.lastName}`.trim();
}

export function shortTimeAgo(date: string | null | undefined): string {
  if (!date) return "";
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) return "now";
  if (diffMin < 60) return `${diffMin}m`;
  if (diffHour < 24) return `${diffHour}h`;
  if (diffDay < 7) return `${diffDay}d`;
  if (diffWeek < 4) return `${diffWeek}w`;
  if (diffMonth < 12) return `${diffMonth}mo`;
  return `${diffYear}y`;
}

export function validateEmail(email: string): boolean {
  if (!email || !email.trim()) return true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function validatePhone(phone: string): boolean {
  if (!phone || !phone.trim()) return true;
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length >= 10 && digitsOnly.length <= 11;
}

export async function downloadPdf(
  endpoint: string,
  filename: string,
): Promise<void> {
  const { useAuthStore } = await import("@/lib/stores/auth-store");
  const { accessToken } = useAuthStore.getState();

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

  const headers: Record<string, string> = {};
  if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;

  const res = await fetch(`${API_URL}${endpoint}`, { method: "GET", headers });

  if (!res.ok) {
    throw new Error(`Failed to generate PDF (${res.status})`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatPhoneNumber(phone: string): string {
  if (!phone) return "";

  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, "");

  // Limit to 10 digits (US phone number)
  const limitedDigits = digitsOnly.slice(0, 10);

  if (limitedDigits.length === 0) {
    return "";
  }

  if (limitedDigits.length <= 3) {
    return `(${limitedDigits}`;
  }

  if (limitedDigits.length <= 6) {
    return `(${limitedDigits.slice(0, 3)})-${limitedDigits.slice(3)}`;
  }

  return `(${limitedDigits.slice(0, 3)})-${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
}
