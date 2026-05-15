"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useDebouncedValue } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type {
  GlobalSearchResponse,
  GlobalSearchResult,
  GlobalSearchType,
} from "@pin/contracts/global-search";
import { globalSearchKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  CalendarClock,
  FolderKanban,
  Layers,
  Loader2,
  MapPin,
  Package,
  Pin,
  Search,
  Shield,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

const SEARCH_LIMIT = 4;
const EMPTY_SECTIONS: GlobalSearchResponse["data"]["sections"] = [];

const TYPE_CONFIG = {
  pin: { icon: Pin, className: "bg-blue-500/10 text-blue-600" },
  pinGroup: { icon: Layers, className: "bg-indigo-500/10 text-indigo-600" },
  series: {
    icon: CalendarClock,
    className: "bg-violet-500/10 text-violet-600",
  },
  project: {
    icon: FolderKanban,
    className: "bg-emerald-500/10 text-emerald-600",
  },
  user: { icon: UserRound, className: "bg-cyan-500/10 text-cyan-600" },
  team: { icon: Users, className: "bg-amber-500/10 text-amber-600" },
  location: { icon: MapPin, className: "bg-rose-500/10 text-rose-600" },
  equipment: { icon: Wrench, className: "bg-orange-500/10 text-orange-600" },
  inventory: { icon: Package, className: "bg-lime-500/10 text-lime-700" },
  incident: { icon: Shield, className: "bg-red-500/10 text-red-600" },
} satisfies Record<GlobalSearchType, { icon: LucideIcon; className: string }>;

function resultKey(result: GlobalSearchResult) {
  return `${result.type}:${result.id}`;
}

function TypeIcon({ type }: { type: GlobalSearchType }) {
  const config = TYPE_CONFIG[type];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
        config.className,
      )}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

interface ResultRowProps {
  result: GlobalSearchResult;
  selected: boolean;
  onSelect: (result: GlobalSearchResult) => void;
  onHover: () => void;
}

function ResultRow({ result, selected, onSelect, onHover }: ResultRowProps) {
  return (
    <button
      type="button"
      data-selected={selected}
      onMouseEnter={onHover}
      onClick={() => onSelect(result)}
      className={cn(
        "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
        selected
          ? "bg-accent text-accent-foreground"
          : "text-foreground hover:bg-accent/70",
      )}
    >
      <TypeIcon type={result.type} />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium">{result.title}</span>
          {result.detail && (
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {result.detail}
            </span>
          )}
        </span>
        {(result.subtitle || result.label) && (
          <span className="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <span className="shrink-0">{result.label}</span>
            {result.subtitle && (
              <>
                <span className="text-muted-foreground/50">/</span>
                <span className="truncate">{result.subtitle}</span>
              </>
            )}
          </span>
        )}
      </span>
      <ArrowUpRight
        className={cn(
          "h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity",
          selected && "opacity-100",
          "group-hover:opacity-100",
        )}
      />
    </button>
  );
}

export function GlobalSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const debouncedQuery = useDebouncedValue(query, 180);
  const trimmedQuery = debouncedQuery.trim();

  const { data, isFetching } = useQuery({
    queryKey: globalSearchKeys.query(trimmedQuery, SEARCH_LIMIT),
    queryFn: () => {
      const params = new URLSearchParams({
        q: trimmedQuery,
        limit: String(SEARCH_LIMIT),
      });
      return api.get<GlobalSearchResponse>(`/search?${params.toString()}`);
    },
    enabled: open && trimmedQuery.length > 0,
    staleTime: 10_000,
  });

  const sections = data?.data.sections ?? EMPTY_SECTIONS;
  const results = useMemo(
    () => sections.flatMap((section) => section.results),
    [sections],
  );

  const openSearch = useCallback(() => {
    setOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  const selectResult = useCallback(
    (result: GlobalSearchResult) => {
      closeSearch();
      router.push(result.href);
    },
    [closeSearch, router],
  );

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const isShortcut =
        event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
      if (!isShortcut) return;

      event.preventDefault();
      openSearch();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSearch]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const currentSelectedIndex =
    results.length > 0 ? Math.min(selectedIndex, results.length - 1) : 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length === 0) return;
      setSelectedIndex(
        (current) =>
          (Math.min(current, results.length - 1) + 1) % results.length,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      setSelectedIndex(
        (current) =>
          (Math.min(current, results.length - 1) - 1 + results.length) %
          results.length,
      );
    } else if (event.key === "Enter") {
      const result = results[currentSelectedIndex];
      if (!result) return;
      event.preventDefault();
      selectResult(result);
    }
  };

  const selectedKey = results[currentSelectedIndex]
    ? resultKey(results[currentSelectedIndex])
    : null;
  const hasQuery = query.trim().length > 0;
  const hasResults = results.length > 0;
  const showLoading = isFetching && trimmedQuery.length > 0;

  return (
    <>
      <button
        type="button"
        aria-label="Search (cmd + k)"
        title="Search (cmd + k)"
        onClick={openSearch}
        className="mt-3 flex h-9 w-full items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/60 px-3 text-left text-sm text-sidebar-foreground/70 shadow-[var(--shadow-xs)] transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-2.5 group-data-[collapsible=icon]:text-sidebar-foreground/72 group-data-[collapsible=icon]:shadow-none group-data-[collapsible=icon]:hover:bg-sidebar-accent group-data-[collapsible=icon]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hover:shadow-[var(--shadow-xs)]"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left group-data-[collapsible=icon]:hidden">
          Search
        </span>
        <span className="ml-auto hidden shrink-0 rounded-md border border-sidebar-border bg-sidebar px-1.5 py-0.5 text-[10px] font-medium leading-none text-sidebar-foreground/55 shadow-[var(--shadow-xs)] group-data-[collapsible=icon]:hidden sm:inline-flex">
          cmd + k
        </span>
      </button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen) setOpen(true);
          else closeSearch();
        }}
      >
        <DialogContent
          showCloseButton={false}
          onKeyDown={handleKeyDown}
          className="top-[12vh] max-h-[82vh] translate-y-0 gap-0 overflow-hidden rounded-2xl border border-white/70 bg-background/95 p-0 shadow-[0_28px_80px_hsl(var(--shadow-color)/0.24),0_8px_24px_hsl(var(--shadow-color)/0.12)] backdrop-blur-2xl sm:top-[16vh] sm:max-w-2xl dark:border-white/10 dark:bg-surface/95"
        >
          <DialogTitle className="sr-only">Global search</DialogTitle>
          <div className="flex h-14 items-center gap-3 border-b border-border/70 px-4">
            <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Search your organization..."
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70"
            />
            {showLoading && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
            )}
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedIndex(0);
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {hasQuery && (
            <div className="max-h-[66vh] overflow-y-auto p-2">
              {showLoading && !hasResults ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : !hasResults ? (
                <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                  No results
                </div>
              ) : (
                <div className="space-y-2">
                  {sections.map((section) => (
                    <div key={section.type}>
                      <div className="flex items-center justify-between px-2 py-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-normal text-muted-foreground">
                          {section.label}
                        </p>
                        <span className="text-[11px] tabular-nums text-muted-foreground/70">
                          {section.totalCount}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {section.results.map((result) => {
                          const key = resultKey(result);
                          const index = results.findIndex(
                            (item) => resultKey(item) === key,
                          );
                          return (
                            <ResultRow
                              key={key}
                              result={result}
                              selected={selectedKey === key}
                              onSelect={selectResult}
                              onHover={() => setSelectedIndex(index)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
