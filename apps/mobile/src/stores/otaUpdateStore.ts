import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

interface OTAUpdateState {
  visible: boolean;
  updateId: string;
}

interface OTAUpdateActions {
  showUpdateBanner: (updateId: string) => void;
  hideUpdateBanner: () => void;
  reset: () => void;
}

interface OTAUpdateStore {
  state: OTAUpdateState;
  actions: OTAUpdateActions;
}

const initialState: OTAUpdateState = {
  visible: false,
  updateId: "",
};

export const useOTAUpdateStore = create<OTAUpdateStore>((set) => ({
  state: initialState,
  actions: {
    showUpdateBanner: (updateId) =>
      set(() => ({
        state: {
          visible: true,
          updateId,
        },
      })),
    hideUpdateBanner: () =>
      set(() => ({
        state: initialState,
      })),
    reset: () =>
      set(() => ({
        state: initialState,
      })),
  },
}));

export const useOTAUpdateState = () =>
  useOTAUpdateStore(useShallow((store) => store.state));
export const useOTAUpdateActions = () =>
  useOTAUpdateStore(useShallow((store) => store.actions));
