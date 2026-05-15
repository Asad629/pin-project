import type { Department } from "@pin/contracts/entities";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

interface DepartmentStore {
  departmentsSelection: Department[];
  actions: {
    setDepartmentsSelection: (departments: Department[]) => void;
    reset: () => void;
  };
}

const useDepartmentStore = create<DepartmentStore>((set) => ({
  departmentsSelection: [],

  actions: {
    setDepartmentsSelection: (departmentsSelection: Department[]) =>
      set({ departmentsSelection }),
    reset: () =>
      set({
        departmentsSelection: [],
      }),
  },
}));

export const useDepartmentsSelection = () =>
  useDepartmentStore(useShallow((state) => state.departmentsSelection));
export const useDepartmentActions = () =>
  useDepartmentStore((state) => state.actions);
export const useSelectedDepartmentIds = () =>
  useDepartmentStore(
    useShallow((state) => state.departmentsSelection.map((d) => d.id)),
  );

export { useDepartmentStore };
