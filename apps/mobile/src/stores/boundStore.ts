import { useDepartmentStore } from "./departmentStore";
import { useEquipmentFiltersStore } from "./equipmentFiltersStore";
import { useFiltersStore } from "./filtersStore";
import { useLevelStore } from "./levelStore";
import { useNewPinStore } from "./newPinStore";
import { useTenantStore } from "./tenantStore";

export const resetAllUserStores = () => {
  useFiltersStore.getState().actions.reset();
  useDepartmentStore.getState().actions.reset();
  useLevelStore.getState().actions.reset();
  useNewPinStore.getState().actions.resetPinState();
  useEquipmentFiltersStore.getState().actions.reset();
  useTenantStore.getState().actions.clearTenant();
};
