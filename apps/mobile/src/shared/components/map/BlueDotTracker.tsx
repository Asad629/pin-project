import { useMap } from "@mappedin/react-native-sdk";
import { useBlueDotLocation } from "hooks";
import { useEffect } from "react";

interface BlueDotTrackerProps {
  setZoomToUser: (func: (() => Promise<void>) | null) => void;
  setCanFocusUser: (canFocus: boolean) => void;
  autoFocus?: boolean;
}

const BlueDotTracker = ({
  setZoomToUser,
  setCanFocusUser,
  autoFocus = false,
}: BlueDotTrackerProps) => {
  const { mapView, mapData } = useMap();
  const { zoomToUser, canFocusUser } = useBlueDotLocation({
    mapView,
    mapData,
    autoFocus,
  });

  useEffect(() => {
    setZoomToUser(zoomToUser);
  }, [zoomToUser, setZoomToUser]);
  useEffect(() => {
    setCanFocusUser(canFocusUser);
  }, [canFocusUser, setCanFocusUser]);

  return null;
};

export default BlueDotTracker;
