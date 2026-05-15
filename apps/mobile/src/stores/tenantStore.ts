import type { Tenant, TenantLevel } from "@pin/contracts/entities";
import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const TENANT_STORAGE_KEY = "tenant-storage";
const EMPTY_LEVELS: TenantLevel[] = [];
const DEFAULT_TIMEZONE = "America/New_York";

const secureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await SecureStore.deleteItemAsync(name);
  },
};

interface TenantStore {
  tenant: Tenant | null;
  isHydrated: boolean;
  actions: {
    setTenant: (tenant: Tenant) => void;
    clearTenant: () => void;
  };
}

const useTenantStore = create<TenantStore>()(
  persist(
    (set) => ({
      tenant: null,
      isHydrated: false,

      actions: {
        setTenant: (tenant: Tenant) => {
          set({ tenant });
        },
        clearTenant: () => {
          set({ tenant: null });
        },
      },
    }),
    {
      name: TENANT_STORAGE_KEY,
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({
        tenant: state.tenant,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (!error) {
          useTenantStore.setState({ isHydrated: true });
        }
      },
    },
  ),
);

export const useTenant = () => useTenantStore((state) => state.tenant);
export const useTenantHydrated = () =>
  useTenantStore((state) => state.isHydrated);
export const useTenantActions = () => useTenantStore((state) => state.actions);
export const useLevels = () =>
  useTenantStore((state) => state.tenant?.levels ?? EMPTY_LEVELS);
export const useDefaultLevel = () =>
  useTenantStore(
    (state) =>
      state.tenant?.levels?.find((l) => l.isDefault) ??
      state.tenant?.levels?.[0],
  );
export const useTimezone = () =>
  useTenantStore((state) => state.tenant?.timezone ?? DEFAULT_TIMEZONE);
export const useMapConfig = () =>
  useTenantStore((state) => state.tenant?.mapConfig ?? null);

export { useTenantStore };
