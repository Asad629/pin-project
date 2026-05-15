import { ENV, MIXPANEL_TOKEN } from "config/env";
import { Mixpanel } from "mixpanel-react-native";

const trackAutomaticEvents = false;
export const mixpanel = new Mixpanel(MIXPANEL_TOKEN, trackAutomaticEvents);

mixpanel.init();

if (ENV === "DEV") {
  mixpanel.setLoggingEnabled(true);
}
