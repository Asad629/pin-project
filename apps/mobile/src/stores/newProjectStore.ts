import type { User } from "@pin/contracts/entities";
import type { CreateProjectPinCategoryRequest } from "@pin/contracts/projects";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

interface NewProjectState {
  title: string;
  description: string;
  targetDate: Date | null;
  followers: User[];
  categories: CreateProjectPinCategoryRequest[];
}

interface NewProjectActions {
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  setTargetDate: (date: Date | null) => void;
  setFollowers: (followers: User[]) => void;
  setCategories: (categories: CreateProjectPinCategoryRequest[]) => void;
  resetProjectState: () => void;
}

interface NewProjectStore {
  state: NewProjectState;
  actions: NewProjectActions;
}

const initialState: NewProjectState = {
  title: "",
  description: "",
  targetDate: null,
  followers: [],
  categories: [],
};

export const useNewProjectStore = create<NewProjectStore>((set) => ({
  state: initialState,
  actions: {
    setTitle: (title) => set((store) => ({ state: { ...store.state, title } })),
    setDescription: (description) =>
      set((store) => ({ state: { ...store.state, description } })),
    setTargetDate: (targetDate) =>
      set((store) => ({ state: { ...store.state, targetDate } })),
    setFollowers: (followers) =>
      set((store) => ({ state: { ...store.state, followers } })),
    setCategories: (categories) =>
      set((store) => ({ state: { ...store.state, categories } })),
    resetProjectState: () => set(() => ({ state: initialState })),
  },
}));

export const useNewProjectActions = () =>
  useNewProjectStore((store) => store.actions);
export const useNewProjectState = () =>
  useNewProjectStore(useShallow((store) => store.state));
export const useNewProjectTitle = () =>
  useNewProjectStore((store) => store.state.title);
export const useNewProjectDescription = () =>
  useNewProjectStore((store) => store.state.description);
export const useNewProjectTargetDate = () =>
  useNewProjectStore((store) => store.state.targetDate);
export const useNewProjectFollowers = () =>
  useNewProjectStore((store) => store.state.followers);
export const useNewProjectCategories = () =>
  useNewProjectStore((store) => store.state.categories);
