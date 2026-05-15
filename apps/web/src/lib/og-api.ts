export interface OgData {
  title: string;
  description?: string;
  departmentName?: string;
  departmentColor?: string;
  departmentIcon?: string;
  locationName?: string;
  entityType?: string;
}

export async function fetchOgData(
  entity: string,
  id: string,
): Promise<OgData | null> {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

  try {
    const res = await fetch(`${apiUrl}/og/${entity}/${id}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data as OgData) ?? null;
  } catch {
    return null;
  }
}
