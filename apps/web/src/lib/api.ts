import type { FacilityOption } from "@pin/contracts/auth";
import type { Tenant, User } from "@pin/contracts/entities";
import { ApiError } from "./api/errors";
import { useAuthStore } from "./stores/auth-store";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

let isRefreshing = false;
let refreshQueue: {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}[] = [];

const PUBLIC_AUTH_PATHS = [
  "/auth/check-email",
  "/auth/login/email",
  "/auth/select-tenant",
  "/auth/reset-password",
  "/auth/refresh",
  "/auth/logout",
];

function getHeaders(): HeadersInit {
  const { accessToken } = useAuthStore.getState();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    "X-Request-Id": crypto.randomUUID(),
  };
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }
  return headers;
}

async function refreshTokens(): Promise<string | null> {
  const { refreshToken, setTokens, logout } = useAuthStore.getState();

  if (!refreshToken) {
    logout();
    return null;
  }

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      logout();
      return null;
    }

    const data = await res.json();
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      data.data;

    setTokens(newAccessToken, newRefreshToken);
    return newAccessToken;
  } catch {
    logout();
    return null;
  }
}

function shouldAttemptTokenRefresh(url: string) {
  return !PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

async function fetchWithRefresh<T>(
  url: string,
  options: RequestInit,
): Promise<{ res: Response; data: T }> {
  let res = await fetch(url, options);

  if (res.status === 401 && shouldAttemptTokenRefresh(url)) {
    if (isRefreshing) {
      try {
        const newToken = await new Promise<string>((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        });

        const headers = { ...options.headers } as Record<string, string>;
        headers["Authorization"] = `Bearer ${newToken}`;
        res = await fetch(url, { ...options, headers });
      } catch {
        // Refresh failed — return the original 401 response
      }
    } else {
      isRefreshing = true;

      try {
        const newToken = await refreshTokens();

        if (newToken) {
          refreshQueue.forEach((q) => q.resolve(newToken));
          refreshQueue = [];

          const headers = { ...options.headers } as Record<string, string>;
          headers["Authorization"] = `Bearer ${newToken}`;
          res = await fetch(url, { ...options, headers });
        } else {
          const error = new Error("Token refresh failed");
          refreshQueue.forEach((q) => q.reject(error));
          refreshQueue = [];
        }
      } finally {
        isRefreshing = false;
      }
    }
  }

  let data: T;
  if (res.status === 204) {
    data = {} as T;
  } else {
    const contentType = res.headers.get("content-type");
    if (contentType?.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      data = (text ? { message: text } : {}) as T;
    }
  }
  return { res, data };
}

interface ErrorResponseItem {
  status?: number;
  code?: string;
  title?: string;
  detail?: string;
}

function createApiError(data: unknown, statusCode: number): ApiError {
  const obj = data as Record<string, unknown>;
  let message = `HTTP ${statusCode}`;

  if (Array.isArray(obj?.errors) && obj.errors.length > 0) {
    const first = obj.errors[0] as ErrorResponseItem;
    message = first.detail || first.title || message;
  } else if (typeof obj?.message === "string") {
    message = obj.message;
  } else if (typeof obj?.error === "string") {
    message = obj.error;
  }

  return new ApiError({ status: statusCode, message });
}

export const api = {
  async checkEmail(email: string) {
    const res = await fetch(`${API_URL}/auth/check-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return res.json();
  },

  async loginWithEmail(email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/login/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return res.json() as Promise<{
      data?: {
        accessToken?: string;
        refreshToken?: string;
        user?: unknown;
        tenant?: unknown;
        requiresTenantSelection?: boolean;
        selectionToken?: string;
        tenants?: Array<{
          id: string;
          code: string;
          name: string;
          logoUrl?: string | null;
        }>;
      };
      message?: string;
      code?: string;
      errors?: Array<{
        code?: string;
        detail?: string;
        title?: string;
      }>;
    }>;
  },

  async selectTenant(selectionToken: string, tenantId: string) {
    const res = await fetch(`${API_URL}/auth/select-tenant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectionToken, tenantId }),
    });
    return res.json() as Promise<{
      data?: {
        accessToken: string;
        refreshToken: string;
        user: unknown;
        tenant: unknown;
      };
      message?: string;
      code?: string;
      errors?: Array<{
        code?: string;
        detail?: string;
        title?: string;
      }>;
    }>;
  },

  async listFacilities(): Promise<FacilityOption[]> {
    const { res, data } = await fetchWithRefresh<{
      data: FacilityOption[];
    }>(`${API_URL}/auth/facilities`, {
      method: "GET",
      headers: getHeaders(),
    });
    if (!res.ok) throw createApiError(data, res.status);
    return data.data;
  },

  async switchFacility(
    tenantId: string,
    refreshToken: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: User;
    tenant: Tenant;
  }> {
    const attemptSwitch = async (currentRefreshToken: string) => {
      const res = await fetch(`${API_URL}/auth/switch-tenant`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ tenantId, refreshToken: currentRefreshToken }),
      });
      const data = await res.json();
      return { res, data };
    };

    let result = await attemptSwitch(refreshToken);

    if (result.res.status === 401) {
      const newAccessToken = await refreshTokens();
      const currentRefreshToken = useAuthStore.getState().refreshToken;

      if (newAccessToken && currentRefreshToken) {
        result = await attemptSwitch(currentRefreshToken);
      }
    }

    if (!result.res.ok) {
      throw createApiError(result.data, result.res.status);
    }

    return result.data.data;
  },

  async initResetPassword(email: string): Promise<void> {
    const { res, data } = await fetchWithRefresh<unknown>(
      `${API_URL}/auth/reset-password/init`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ email }),
      },
    );
    if (!res.ok) throw createApiError(data, res.status);
  },

  async verifyResetToken(email: string, resetToken: string): Promise<void> {
    const { res, data } = await fetchWithRefresh<unknown>(
      `${API_URL}/auth/reset-password/verify`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ email, resetToken }),
      },
    );
    if (!res.ok) throw createApiError(data, res.status);
  },

  async confirmResetPassword(
    email: string,
    newPassword: string,
    resetToken: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: unknown;
    tenant: unknown;
  }> {
    const { res, data } = await fetchWithRefresh<{
      data: {
        accessToken: string;
        refreshToken: string;
        user: unknown;
        tenant: unknown;
      };
    }>(`${API_URL}/auth/reset-password/confirm`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, newPassword, resetToken }),
    });
    if (!res.ok) throw createApiError(data, res.status);
    return data.data;
  },

  async logout(): Promise<void> {
    const { accessToken, refreshToken, logout } = useAuthStore.getState();

    if (refreshToken) {
      try {
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            refreshToken,
            ...(accessToken ? { accessToken } : {}),
          }),
        });
      } catch {
        // Local session cleanup should still proceed if revocation fails.
      }
    }

    logout();
  },

  async resendWelcomeEmail(userId: string) {
    const { res, data } = await fetchWithRefresh<{
      message?: string;
    }>(`${API_URL}/auth/resend-welcome-email/${userId}`, {
      method: "POST",
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw createApiError(data, res.status);
    }
    return data;
  },

  async get<T>(endpoint: string): Promise<T> {
    const { res, data } = await fetchWithRefresh<T>(`${API_URL}${endpoint}`, {
      method: "GET",
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw createApiError(data, res.status);
    }
    return data;
  },

  async post<T>(endpoint: string, body: unknown): Promise<T> {
    const url = `${API_URL}${endpoint}`;
    const { res, data } = await fetchWithRefresh<T>(url, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw createApiError(data, res.status);
    }
    return data;
  },

  async put<T>(endpoint: string, body: unknown): Promise<T> {
    const { res, data } = await fetchWithRefresh<T>(`${API_URL}${endpoint}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw createApiError(data, res.status);
    }
    return data;
  },

  async patch<T>(endpoint: string, body: unknown): Promise<T> {
    const { res, data } = await fetchWithRefresh<T>(`${API_URL}${endpoint}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw createApiError(data, res.status);
    }
    return data;
  },

  async delete<T>(endpoint: string, body?: unknown): Promise<T> {
    const { res, data } = await fetchWithRefresh<T>(`${API_URL}${endpoint}`, {
      method: "DELETE",
      headers: getHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      throw createApiError(data, res.status);
    }
    return data;
  },
};
