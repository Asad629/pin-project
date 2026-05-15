import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemePreference = "system" | "light" | "dark";

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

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

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: "light",
      setPreference: (preference) => set({ preference }),
    }),
    {
      name: "theme-preference",
      storage: createJSONStorage(() => secureStorage),
    },
  ),
);

export const useThemePreference = () =>
  useThemeStore((state) => state.preference);
export const useSetThemePreference = () =>
  useThemeStore((state) => state.setPreference);
