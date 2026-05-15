import { useEffect } from "react";
import { AppState } from "react-native";

const useAppActive = (callback: () => void) => {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        callback();
      }
    });

    return () => subscription.remove();
  }, [callback]);
};

export default useAppActive;
