"use client";

import { Input } from "@/components/ui/input";
import Colors from "@/lib/colors";
import { Loader2, Search } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const ICONIFY_API = "https://api.iconify.design";

const ICON_SETS = [
  "fa6-solid", // Font Awesome 6 Solid (1,400+)
  "fa6-regular", // Font Awesome 6 Regular (160+)
  // "mdi",       // Material Design Icons (7,400+)
  // "lucide",    // Lucide (1,500+)
  // "tabler",    // Tabler Icons (5,200+)
  // "ph",        // Phosphor (6,000+)
  // "heroicons", // Heroicons (450+)
];

const ICON_PREFIXES = ICON_SETS.join(",");

interface IconifySearchResult {
  icons: string[];
  total: number;
  limit: number;
  start: number;
  collections: Record<string, { name: string; total: number }>;
}

interface IconPickerProps {
  value?: string;
  onChange: (iconUrl: string) => void;
  color?: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

function iconToUrl(iconName: string): string {
  const [prefix, name] = iconName.split(":");
  return `${ICONIFY_API}/${prefix}/${name}.svg?color=white`;
}

function iconToDisplayName(iconName: string): string {
  const [, name] = iconName.split(":");
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function IconPicker({
  value,
  onChange,
  color = Colors.blue.medium,
}: IconPickerProps) {
  const [search, setSearch] = useState("");
  const [icons, setIcons] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const searchIcons = useCallback(async (query: string) => {
    if (!query.trim()) {
      setIcons([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        query: query.trim(),
        limit: "64",
        prefixes: ICON_PREFIXES,
      });

      const response = await fetch(`${ICONIFY_API}/search?${params}`);
      const data: IconifySearchResult = await response.json();
      setIcons(data.icons || []);
    } catch (error) {
      console.error("Failed to search icons:", error);
      setIcons([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    searchIcons(debouncedSearch);
  }, [debouncedSearch, searchIcons]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
        <Input
          placeholder="Search icons..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="h-48 overflow-y-auto border rounded-lg p-2">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/70" />
          </div>
        ) : icons.length > 0 ? (
          <div className="grid grid-cols-8 gap-2">
            {icons.map((iconName) => {
              const iconUrl = iconToUrl(iconName);
              const isSelected = value === iconUrl;
              const displayName = iconToDisplayName(iconName);

              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => onChange(iconUrl)}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-muted"
                  style={{
                    backgroundColor: isSelected ? color : "transparent",
                  }}
                  title={displayName}
                >
                  <Image
                    src={iconUrl}
                    alt={displayName}
                    width={20}
                    height={20}
                    className="h-5 w-5"
                    style={{ filter: isSelected ? "none" : "invert(1)" }}
                    unoptimized
                  />
                </button>
              );
            })}
          </div>
        ) : hasSearched ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No icons found</p>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Type to search icons
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
