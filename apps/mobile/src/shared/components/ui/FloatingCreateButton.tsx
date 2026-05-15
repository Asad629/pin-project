import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import {
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { mixpanel } from "src/mixpanel";

const TAB_BAR_HEIGHT = Platform.OS === "ios" ? 49 : 80;
const TABLET_BREAKPOINT = 768;

function FloatingCreateButton() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const pathname = usePathname();

  const isTablet = width >= TABLET_BREAKPOINT;
  const isMoreScreen = pathname?.includes("/more");
  const isChatScreen =
    pathname?.includes("/chat") || pathname?.includes("/new-chat");

  const handlePress = () => {
    mixpanel.track("Create Menu Opened");
    router.push("/(protected)/create-menu");
  };

  // Hide button on more screen and chat screen (has its own FAB)
  if (isMoreScreen || isChatScreen) {
    return null;
  }

  const bottomPosition = isTablet
    ? insets.bottom + 24
    : TAB_BAR_HEIGHT + insets.bottom + 16;

  const rightPosition = isTablet ? 24 : 20;

  return (
    <Pressable
      style={[styles.fab, { bottom: bottomPosition, right: rightPosition }]}
      onPress={handlePress}
    >
      <View style={styles.content}>
        <Ionicons name="add" size={28} color="white" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    width: 52,
    height: 52,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 8,
    zIndex: 100,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
});

export default FloatingCreateButton;
