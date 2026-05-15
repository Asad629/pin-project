import { useEffect, useState } from "react";

interface UseDebouncedSearchReturn {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  debouncedSearch: string;
  isSearching: boolean;
}

export function useDebouncedSearch(
  onSearchChange?: () => void,
  delay: number = 300,
): UseDebouncedSearchReturn {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== debouncedSearch) {
        setDebouncedSearch(searchQuery);
        onSearchChange?.();
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch, delay, onSearchChange]);

  return {
    searchQuery,
    setSearchQuery,
    debouncedSearch,
    isSearching: debouncedSearch.trim().length > 0,
  };
}
