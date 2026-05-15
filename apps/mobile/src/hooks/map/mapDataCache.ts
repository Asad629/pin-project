let cachedMapData: any = null;

export function getCachedMapData(): any {
  return cachedMapData;
}

export function setCachedMapData(mapData: any): void {
  if (mapData && !cachedMapData) {
    cachedMapData = mapData;
  }
}

export function clearCachedMapData(): void {
  cachedMapData = null;
}
