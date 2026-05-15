import type { Tenant } from "@pin/contracts/entities";
import type {
  CreateTenantRequest,
  PlatformAuditLogEntry,
  SyncTenantLevelsResponse,
  UpdateTenantRequest,
} from "@pin/contracts/tenants";
import { getClerkToken } from "./clerk-auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";

function getHeaders(): HeadersInit {
  const token = getClerkToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

function handleResponse<T>(res: Response, data: T): T {
  if (!res.ok) {
    const err = data as Record<string, string>;
    throw new Error(err.message || err.error || `HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  async get<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "GET",
      headers: getHeaders(),
    });
    const data = await res.json();
    return handleResponse(res, data);
  },

  async post<T>(endpoint: string, body: unknown): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return handleResponse(res, data);
  },

  async put<T>(endpoint: string, body: unknown): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return handleResponse(res, data);
  },

  async delete<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (res.status === 204) {
      return {} as T;
    }
    const data = await res.json();
    return handleResponse(res, data);
  },

  async getTenants(): Promise<{ data: Tenant[] }> {
    return this.get("/tenants");
  },

  async getTenant(id: string): Promise<{ data: Tenant }> {
    return this.get(`/tenants/${id}`);
  },

  async createTenant(tenant: CreateTenantRequest): Promise<{ data: Tenant }> {
    return this.post("/tenants", tenant);
  },

  async updateTenant(
    id: string,
    data: UpdateTenantRequest,
  ): Promise<{ data: Tenant }> {
    return this.put(`/tenants/${id}`, data);
  },

  async getAuditLogs(): Promise<{ data: PlatformAuditLogEntry[] }> {
    return this.get("/tenants/audit-logs");
  },

  async syncLevels(
    tenantId: string,
  ): Promise<{ data: SyncTenantLevelsResponse }> {
    return this.post(`/tenants/${tenantId}/levels/sync`, {});
  },
};
