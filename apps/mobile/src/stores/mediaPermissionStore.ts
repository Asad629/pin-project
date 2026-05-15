import { create } from "zustand";

interface MediaPermissionStore {
  selectedUserIds: string[];
  selectedDepartmentIds: string[];
  setSelectedUserIds: (ids: string[]) => void;
  setSelectedDepartmentIds: (ids: string[]) => void;
  reset: () => void;
}

export const useMediaPermissionStore = create<MediaPermissionStore>((set) => ({
  selectedUserIds: [],
  selectedDepartmentIds: [],
  setSelectedUserIds: (ids) => set({ selectedUserIds: ids }),
  setSelectedDepartmentIds: (ids) => set({ selectedDepartmentIds: ids }),
  reset: () => set({ selectedUserIds: [], selectedDepartmentIds: [] }),
}));
