"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

const STORAGE_PREFIX = "sectionUrl:";

export function SectionUrlTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const parts = pathname.split("/").filter(Boolean);
    const section = parts[0];
    if (!section) return;

    // Skip detail pages (any segment that looks like a UUID)
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;
    if (parts.some((p) => uuidPattern.test(p))) return;

    const qs = searchParams.toString();
    const fullUrl = qs ? `${pathname}?${qs}` : pathname;
    sessionStorage.setItem(`${STORAGE_PREFIX}${section}`, fullUrl);
  }, [pathname, searchParams]);

  return null;
}

export function getSectionUrl(section: string): string {
  if (typeof window === "undefined") return `/${section}`;
  return sessionStorage.getItem(`${STORAGE_PREFIX}${section}`) ?? `/${section}`;
}

export function clearAllSectionUrls() {
  if (typeof window === "undefined") return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((key) => sessionStorage.removeItem(key));
}
