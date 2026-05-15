import { useCallback, useEffect, useState } from "react";

interface SearchResult {
  id: string;
  name: string;
}

const useMapSearch = (
  mapViewRef: any,
  debouncedSearchQuery: string,
  rawSearchQuery: string,
) => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const generateSearchResults = useCallback(async () => {
    const mapData = mapViewRef.current?.mapData;
    if (!mapData?.Search) {
      setIsSearching(false);
      return setResults([]);
    }

    try {
      if (typeof mapData.Search.enable === "function") {
        await mapData.Search.enable();
      }

      const searchResults = await mapData.Search.query(debouncedSearchQuery);
      if (!searchResults) {
        setIsSearching(false);
        return setResults([]);
      }

      const locationResults = searchResults.enterpriseLocations || [];

      const mappedResults = locationResults.map((result: any) => {
        const location = result.item || result;
        const floorId = location.spaces?.[0]?.floor?.id;
        const levelIds: string[] =
          location.levelIds || (floorId ? [floorId] : []);

        return {
          ...location,
          levelIds,
          _originalLocation: location,
          searchScore: result.score,
        };
      });

      setResults(mappedResults);
    } catch (error) {
      console.warn("Error performing search:", error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [mapViewRef, debouncedSearchQuery]);

  // Show loading immediately when user starts typing (before debounce completes)
  useEffect(() => {
    if (rawSearchQuery && rawSearchQuery.trim().length > 0) {
      setIsSearching(true);
    } else {
      setIsSearching(false);
      setResults([]);
    }
  }, [rawSearchQuery]);

  // Run search after debounce
  useEffect(() => {
    if (!debouncedSearchQuery || debouncedSearchQuery.trim().length === 0) {
      return;
    }
    generateSearchResults();
  }, [debouncedSearchQuery, generateSearchResults]);

  return { results, setResults, isSearching };
};

export default useMapSearch;
