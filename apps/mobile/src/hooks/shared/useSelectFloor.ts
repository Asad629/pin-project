import type { TenantLevel } from "@pin/contracts/entities";
import { mixpanel } from "src/mixpanel";

const useSelectFloor = (
  router: any,
  isUpdatePin: boolean,
  pinId: string | null = null,
) => {
  const onPressLevel = (item: TenantLevel) => {
    try {
      // Track level selection
      mixpanel.track("Pin Level Selected", {
        context: isUpdatePin ? "edit_pin" : "new_pin",
      });

      const navigationParams = {
        levelId: item.mappedinId,
        shortName: item.shortName,
        name: item.name,
        mode: isUpdatePin ? "update" : "create",
        pinId: pinId,
      };

      const targetRoute = isUpdatePin
        ? `/(protected)/pins/${pinId}/select-location`
        : "/(protected)/pins/new/select-location";

      router.push({
        pathname: targetRoute,
        params: navigationParams,
      });
    } catch (error) {
      console.error("Error in onPressLevel:", error);
    }
  };

  return {
    onPressLevel,
  };
};

export default useSelectFloor;
