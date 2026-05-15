export {
  useAuthStore,
  useDefaultLevel,
  useLevels,
  useMapConfig,
  useTenant,
} from "./auth-store";

export { useCreateEquipmentStore } from "./create-equipment-store";
export { useCreateInventoryStore } from "./create-inventory-store";
export { useCreatePinStore } from "./create-pin-store";

import { useCreateEquipmentStoreInternal } from "./create-equipment-store";
import { useCreateInventoryStoreInternal } from "./create-inventory-store";
import { useCreatePinStore } from "./create-pin-store";

export const resetAllUserStores = () => {
  useCreatePinStore.getState().reset();
  useCreateEquipmentStoreInternal.getState().actions.reset();
  useCreateInventoryStoreInternal.getState().actions.reset();
};
