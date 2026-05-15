import { z } from "zod";

export const globalSearchTypeValues = [
  "pin",
  "pinGroup",
  "series",
  "project",
  "user",
  "team",
  "location",
  "equipment",
  "inventory",
  "incident",
] as const;

export const globalSearchQuerySchema = z.object({
  q: z.string().trim().max(120).default(""),
  limit: z.coerce.number().int().min(1).max(8).default(4),
});

export type GlobalSearchType = (typeof globalSearchTypeValues)[number];
export type GlobalSearchQuery = z.infer<typeof globalSearchQuerySchema>;

export interface GlobalSearchResult {
  id: string;
  type: GlobalSearchType;
  label: string;
  title: string;
  subtitle?: string | null;
  detail?: string | null;
  href: string;
}

export interface GlobalSearchSection {
  type: GlobalSearchType;
  label: string;
  totalCount: number;
  results: GlobalSearchResult[];
}

export interface GlobalSearchResponse {
  data: {
    query: string;
    totalCount: number;
    sections: GlobalSearchSection[];
  };
}
