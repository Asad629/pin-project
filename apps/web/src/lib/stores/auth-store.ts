import type { Tenant, TenantLevel, User } from "@pin/contracts/entities";
import * as Sentry from "@sentry/nextjs";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const AUTH_COOKIE = "pin-web-session";
const EMPTY_LEVELS: TenantLevel[] = [];

function setAuthCookie(authenticated: boolean) {
  if (typeof document === "undefined") return;
  if (authenticated) {
    document.cookie = `${AUTH_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
  } else {
    document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0`;
  }
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  tenant: Tenant | null;
  user: User | null;
  isAuthenticated: boolean;

  setTenant: (tenant: Tenant) => void;
  setAuth: (accessToken: string, refreshToken: string, user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      tenant: null,
      user: null,
      isAuthenticated: false,

      setTenant: (tenant) => set({ tenant }),

      setAuth: (accessToken, refreshToken, user) => {
        Sentry.setUser({ id: user.id, email: user.email });
        setAuthCookie(true);
        set({
          accessToken,
          refreshToken,
          user,
          isAuthenticated: true,
        });
      },

      setTokens: (accessToken, refreshToken) =>
        set({
          accessToken,
          refreshToken,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      logout: () => {
        Sentry.setUser(null);
        setAuthCookie(false);
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          tenant: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "pin-web-auth",
    },
  ),
);

export const useTenant = () => useAuthStore((state) => state.tenant);
export const useLevels = () =>
  useAuthStore((state) => state.tenant?.levels ?? EMPTY_LEVELS);
export const useDefaultLevel = () =>
  useAuthStore(
    (state) =>
      state.tenant?.levels?.find((l) => l.isDefault) ??
      state.tenant?.levels?.[0],
  );
export const useMapConfig = () =>
  useAuthStore((state) => state.tenant?.mapConfig ?? null);
