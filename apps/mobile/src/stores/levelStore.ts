import { create } from "zustand";

// Level type based on common usage patterns in the codebase
export interface Level {
  id: string;
  name: string;
  shortName?: string;
}

interface LevelStore {
  selectedLevel: Level | null;
  selectedLevelKey: string | null;
  actions: {
    setSelectedLevel: (level: Level | null) => void;
    setSelectedLevelKey: (key: string | null) => void;
    reset: () => void;
  };
}

const useLevelStore = create<LevelStore>((set) => ({
  selectedLevel: null,
  selectedLevelKey: null,

  actions: {
    setSelectedLevel: (level: Level | null) => set({ selectedLevel: level }),
    setSelectedLevelKey: (key: string | null) => set({ selectedLevelKey: key }),
    reset: () =>
      set({
        selectedLevel: null,
        selectedLevelKey: null,
      }),
  },
}));
export const useSelectedLevel = () =>
  useLevelStore((state) => state.selectedLevel);
export const useLevelKey = () =>
  useLevelStore((state) => state.selectedLevelKey);

export const useLevelActions = () => useLevelStore((state) => state.actions);

export { useLevelStore };
