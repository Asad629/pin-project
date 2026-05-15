import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "config/env";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

export function extractErrorMessage(error: any, fallback: string): string {
  const data = error?.response?.data;
  if (data?.errors?.[0]?.detail) return data.errors[0].detail;
  if (data?.message) return data.message;
  return fallback;
}

let onSessionExpired: (() => void) | null = null;
export const setOnSessionExpired = (callback: (() => void) | null) => {
  onSessionExpired = callback;
};

let isRefreshing = false;
let refreshQueue: ((token: string) => void)[] = [];

const AUTH_REFRESH_EXCLUDED_PATHS = [
  "/auth/check-email",
  "/auth/login",
  "/auth/logout",
  "/auth/refresh",
  "/auth/register",
  "/auth/reset-password",
  "/auth/select-tenant",
  "/auth/switch-tenant",
];

const shouldSkipAuthRefresh = (url?: string) =>
  AUTH_REFRESH_EXCLUDED_PATHS.some((path) => url?.includes(path));

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config.headers.set("X-Request-Id", Crypto.randomUUID());

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      shouldSkipAuthRefresh(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve) => {
        refreshQueue.push((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      if (!refreshToken) throw new Error("No refresh token");

      const response = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
        refreshToken,
      });

      const { accessToken, refreshToken: newRefreshToken } = response.data.data;
      await SecureStore.setItemAsync("accessToken", accessToken);
      await SecureStore.setItemAsync("refreshToken", newRefreshToken);

      refreshQueue.forEach((cb) => cb(accessToken));
      refreshQueue = [];

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch {
      refreshQueue = [];
      onSessionExpired?.();
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  },
);

export default apiClient;
