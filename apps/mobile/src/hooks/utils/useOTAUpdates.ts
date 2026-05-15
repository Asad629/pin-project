import * as Updates from "expo-updates";
import { useCallback, useEffect, useRef } from "react";
import { useOTAUpdateActions } from "src/stores";
import useAppActive from "./useAppActive";

const CHECK_COOLDOWN_MS = 30_000;

const useOTAUpdates = () => {
  const { showUpdateBanner } = useOTAUpdateActions();
  const isCheckingRef = useRef(false);
  const hasShownBannerRef = useRef(false);
  const lastCheckAtRef = useRef(0);

  const checkForUpdates = useCallback(async () => {
    if (__DEV__) return;
    if (isCheckingRef.current) return;

    const now = Date.now();
    if (now - lastCheckAtRef.current < CHECK_COOLDOWN_MS) return;

    isCheckingRef.current = true;
    lastCheckAtRef.current = now;

    try {
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        if (hasShownBannerRef.current) return;

        const updateId = update.manifest?.id?.slice(0, 8) || "unknown";

        await Updates.fetchUpdateAsync();
        hasShownBannerRef.current = true;
        showUpdateBanner(updateId);
      }
    } catch (e) {
      console.error("[OTA] Error checking for update:", e);
    } finally {
      isCheckingRef.current = false;
    }
  }, []);

  useEffect(() => {
    checkForUpdates();
  }, [checkForUpdates]);

  useAppActive(checkForUpdates);
};

export default useOTAUpdates;
