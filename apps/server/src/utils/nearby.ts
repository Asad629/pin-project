import { calculateDistance, parseCoordinates } from "@/utils/distance";

interface WithCoordinates {
  coordinates: string | null;
}

export function sortByDistance<T extends WithCoordinates>(
  items: T[],
  lat: number,
  lon: number,
  maxResults: number,
): (T & { distance: number | null })[] {
  return items
    .map((item) => {
      const coords = parseCoordinates(item.coordinates || undefined);
      const distance = coords
        ? calculateDistance(lat, lon, coords.lat, coords.lon)
        : null;
      return { ...item, distance };
    })
    .sort((a, b) => {
      if (a.distance === null && b.distance === null) return 0;
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    })
    .slice(0, maxResults);
}
