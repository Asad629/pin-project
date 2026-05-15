import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";

const useLocation = () => {
  const [errorMsg, setErrorMsg] = useState("");
  const [location, setLocation] = useState(null);

  const getUserLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
      setErrorMsg("");
    } catch (error) {
      setErrorMsg("Error fetching location");

      console.error(error);
    }
  }, []);

  useEffect(() => {
    getUserLocation();
  }, [getUserLocation]);

  return { errorMsg, location, refreshLocation: getUserLocation };
};

export default useLocation;
