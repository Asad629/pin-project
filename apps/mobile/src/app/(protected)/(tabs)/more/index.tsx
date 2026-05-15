import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import type { FacilityOption } from "@pin/contracts/auth";
import * as Sentry from "@sentry/react-native";
import * as Application from "expo-application";
import { useRouter } from "expo-router";
import * as Updates from "expo-updates";
import useUserServices from "hooks/users/useUserServices";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { listFacilities, switchTenant } from "services";
import type { ColorPalette } from "shared/colors";
import { Spinner } from "shared/components";
import UserAvatar from "shared/components/people/UserAvatar";
import {
  getDndStatus,
  getDndSummaryLines,
  isDndActive,
} from "shared/utils/dndUtils";
import { getFullName } from "shared/utils/name";
import { useNotification } from "src/contexts/NotificationContext";
import { useAuth } from "src/contexts/SessionContext";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useHasPermission } from "src/stores";
import { useTenant } from "src/stores/tenantStore";
import { useThemePreference } from "src/stores/themeStore";

interface ListItemProps {
  icon: React.ReactNode;
  label: string;
  subtitles?: string[];
  onPress?: () => void;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  colors: ColorPalette;
}

function ListItem({
  icon,
  label,
  subtitles,
  onPress,
  rightElement,
  showChevron = true,
  colors,
}: ListItemProps) {
  const content = (
    <View style={styles.listItem}>
      <View style={styles.listItemLeft}>
        <View style={styles.listItemIcon}>{icon}</View>
        <View style={styles.listItemTextContainer}>
          <Text style={[styles.listItemLabel, { color: colors.ui.text }]}>
            {label}
          </Text>
          {subtitles?.map((line, i) => (
            <Text
              key={i}
              style={[
                styles.listItemSubtitle,
                { color: colors.ui.textSecondary },
              ]}
            >
              {line}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.listItemRight}>
        {rightElement}
        {showChevron && (
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.ui.textSecondary}
          />
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.6}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

export default function More() {
  const router = useRouter();
  const facilitySheetRef = useRef<BottomSheetModal>(null);
  const { signOut, switchFacilitySession, token } = useAuth();
  const { expoPushToken } = useNotification();
  const { user, isLoadingUser } = useUserServices();
  const canViewAnalytics = useHasPermission("analytics.read");
  const canViewEquipment = useHasPermission("equipment.read");
  const canViewInventory = useHasPermission("inventory.read");
  const tenant = useTenant();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [facilities, setFacilities] = useState<FacilityOption[]>([]);
  const [isSwitchingFacility, setIsSwitchingFacility] = useState(false);
  const [switchingFacilityName, setSwitchingFacilityName] = useState("");
  const Colors = useThemeColors();

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "More" });
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadFacilities = async () => {
      const response = await listFacilities();
      if (isMounted) {
        setFacilities(response.data);
      }
    };

    loadFacilities();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const dndStatus = user ? getDndStatus(user) : undefined;
  const dndSubtitles = user ? getDndSummaryLines(user) : undefined;
  const dndActive = user ? isDndActive(user) : false;
  const themePreference = useThemePreference();
  const otherFacilities = facilities.filter((facility) => !facility.isCurrent);
  const currentFacilityName =
    facilities.find((facility) => facility.isCurrent)?.name ?? tenant?.name;
  const canSwitchFacilities =
    facilities.length > 1 && otherFacilities.length > 0;
  const facilitySheetBackgroundStyle = useMemo(
    () => ({ backgroundColor: Colors.ui.card }),
    [Colors.ui.card],
  );
  const facilitySheetHandleStyle = useMemo(
    () => ({ backgroundColor: Colors.gray.medium }),
    [Colors.gray.medium],
  );

  const renderFacilityBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        opacity={0.45}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    [],
  );

  const performLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut(expoPushToken ?? undefined);
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleContactDispatch = async () => {
    try {
      const phoneNumber = tenant?.dispatchPhoneNumber;
      if (!phoneNumber) return;
      const url = `tel:${phoneNumber}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.log("Unable to open phone URL:", error);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: performLogout,
      },
    ]);
  };

  const performSwitchFacility = async (facility: FacilityOption) => {
    facilitySheetRef.current?.dismiss();
    setSwitchingFacilityName(facility.name);
    setIsSwitchingFacility(true);

    try {
      const response = await switchTenant(facility.id);
      if (
        response.data?.accessToken &&
        response.data.refreshToken &&
        response.data.user &&
        response.data.tenant
      ) {
        const { accessToken, refreshToken, user, tenant } = response.data;
        await switchFacilitySession(accessToken, refreshToken, user, tenant);
        router.replace("/(protected)/(tabs)/(overview)");
      } else {
        Alert.alert(
          "Unable to switch facility",
          response.error || "Please try again.",
        );
      }
    } catch (error) {
      console.error("Error switching facility:", error);
      Alert.alert("Unable to switch facility", "Please try again.");
    } finally {
      setIsSwitchingFacility(false);
      setSwitchingFacilityName("");
    }
  };

  const handleSwitchFacilities = () => {
    if (!canSwitchFacilities) return;
    facilitySheetRef.current?.present();
  };

  if (isLoadingUser || isLoggingOut) {
    return <Spinner />;
  }

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <TouchableOpacity
          style={[
            styles.userSectionContainer,
            { backgroundColor: Colors.ui.card },
          ]}
          onPress={() => router.push("/more/account")}
          activeOpacity={0.6}
        >
          <View style={styles.userSection}>
            <UserAvatar user={user} size={38} />
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: Colors.ui.text }]}>
                {user ? getFullName(user) : ""}
              </Text>
              <Text
                style={[
                  styles.userSubtitle,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                My Profile & more
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.ui.textSecondary}
            />
          </View>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          SETTINGS
        </Text>
        <View
          style={[styles.sectionContainer, { backgroundColor: Colors.ui.card }]}
        >
          <ListItem
            colors={Colors}
            icon={
              <Ionicons
                name={dndActive ? "moon" : "moon-outline"}
                size={22}
                color={dndActive ? Colors.purple.medium : Colors.ui.text}
              />
            }
            label="Do Not Disturb"
            subtitles={dndSubtitles}
            onPress={() => router.push("/more/dnd-schedule")}
            rightElement={
              dndStatus ? (
                <Text
                  style={{
                    fontSize: 15,
                    color: Colors.purple.medium,
                    fontWeight: "500",
                  }}
                >
                  {dndStatus}
                </Text>
              ) : undefined
            }
          />
          <View
            style={[styles.separator, { backgroundColor: Colors.ui.separator }]}
          />
          <ListItem
            colors={Colors}
            icon={
              <Ionicons
                name="contrast-outline"
                size={22}
                color={Colors.ui.text}
              />
            }
            label="Theme"
            onPress={() => router.push("/more/theme")}
            rightElement={
              <Text style={{ fontSize: 15, color: Colors.ui.textSecondary }}>
                {themePreference === "system"
                  ? "System"
                  : themePreference === "dark"
                    ? "Dark"
                    : "Light"}
              </Text>
            }
          />
        </View>

        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          RESOURCES
        </Text>
        <View
          style={[styles.sectionContainer, { backgroundColor: Colors.ui.card }]}
        >
          {canViewAnalytics && (
            <>
              <ListItem
                colors={Colors}
                icon={
                  <Ionicons
                    name="bar-chart-outline"
                    size={22}
                    color={Colors.ui.text}
                  />
                }
                label="Analytics"
                onPress={() => router.push("/more/analytics")}
              />
              <View
                style={[
                  styles.separator,
                  { backgroundColor: Colors.ui.separator },
                ]}
              />
            </>
          )}
          <>
            <ListItem
              colors={Colors}
              icon={<Feather name="repeat" size={22} color={Colors.ui.text} />}
              label="Recurring Pins"
              onPress={() => router.push("/more/recurring-pins")}
            />
            <ListItem
              colors={Colors}
              icon={
                <MaterialCommunityIcons
                  name="shield-half-full"
                  size={22}
                  color={Colors.ui.text}
                />
              }
              label="Incidents"
              onPress={() => router.push("/more/incidents")}
            />
            <View
              style={[
                styles.separator,
                { backgroundColor: Colors.ui.separator },
              ]}
            />
          </>
          {canViewEquipment && (
            <>
              <ListItem
                colors={Colors}
                icon={<Feather name="tool" size={22} color={Colors.ui.text} />}
                label="Equipment"
                onPress={() => router.push("/more/equipment")}
              />
              <View
                style={[
                  styles.separator,
                  { backgroundColor: Colors.ui.separator },
                ]}
              />
            </>
          )}
          {canViewInventory && (
            <>
              <ListItem
                colors={Colors}
                icon={<Feather name="box" size={22} color={Colors.ui.text} />}
                label="Inventory"
                onPress={() => router.push("/more/inventory")}
              />
              <View
                style={[
                  styles.separator,
                  { backgroundColor: Colors.ui.separator },
                ]}
              />
            </>
          )}
          <ListItem
            colors={Colors}
            icon={<Feather name="folder" size={22} color={Colors.ui.text} />}
            label="Projects"
            onPress={() => router.push("/projects")}
          />
          <View
            style={[styles.separator, { backgroundColor: Colors.ui.separator }]}
          />
          <ListItem
            colors={Colors}
            icon={<Feather name="map" size={22} color={Colors.ui.text} />}
            label="Locations"
            onPress={() => router.push("/more/locations")}
          />
        </View>

        <View style={styles.logoutSection}>
          {tenant?.showDispatchCallOption && tenant.dispatchPhoneNumber && (
            <View
              style={[
                styles.sectionContainer,
                { backgroundColor: Colors.ui.card },
              ]}
            >
              <TouchableOpacity
                style={styles.contactButton}
                onPress={handleContactDispatch}
                activeOpacity={0.6}
              >
                <View style={styles.logoutContent}>
                  <View style={styles.listItemIcon}>
                    <Ionicons
                      name="call-outline"
                      size={22}
                      color={Colors.ui.text}
                    />
                  </View>
                  <Text style={[styles.contactText, { color: Colors.ui.text }]}>
                    Call Dispatch
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
          {canSwitchFacilities && (
            <View
              style={[
                styles.sectionContainer,
                { backgroundColor: Colors.ui.card },
              ]}
            >
              <ListItem
                colors={Colors}
                icon={
                  <Ionicons
                    name="business-outline"
                    size={22}
                    color={Colors.ui.text}
                  />
                }
                label="Switch Facility"
                subtitles={
                  currentFacilityName ? [currentFacilityName] : undefined
                }
                onPress={handleSwitchFacilities}
              />
            </View>
          )}
          <View
            style={[
              styles.sectionContainer,
              { backgroundColor: Colors.ui.card },
            ]}
          >
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
              disabled={isLoggingOut}
              activeOpacity={0.6}
            >
              {isLoggingOut ? (
                <ActivityIndicator size="small" color="#FF3B30" />
              ) : (
                <View style={styles.logoutContent}>
                  <View style={styles.listItemIcon}>
                    <Ionicons
                      name="log-out-outline"
                      size={22}
                      color="#FF3B30"
                    />
                  </View>
                  <Text style={styles.logoutText}>Logout</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.versionContainer}>
          <Text
            style={[styles.versionText, { color: Colors.ui.textSecondary }]}
          >
            Version {Application.nativeApplicationVersion || "1.0.0"}
          </Text>
          {!Updates.isEmbeddedLaunch && Updates.updateId && (
            <Text
              style={[styles.versionText, { color: Colors.ui.textSecondary }]}
            >
              {Updates.updateId.slice(0, 8)}
            </Text>
          )}
          <TouchableOpacity
            onPress={() => Sentry.showFeedbackWidget()}
            activeOpacity={0.6}
          >
            <Text style={[styles.reportBugText, { color: Colors.blue.medium }]}>
              Report a bug
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <BottomSheetModal
        ref={facilitySheetRef}
        backdropComponent={renderFacilityBackdrop}
        backgroundStyle={facilitySheetBackgroundStyle}
        handleIndicatorStyle={facilitySheetHandleStyle}
        enableDynamicSizing
        enablePanDownToClose
      >
        <BottomSheetScrollView
          contentContainerStyle={styles.facilitySheetContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.facilitySheetHeader}>
            <Text
              style={[styles.facilitySheetTitle, { color: Colors.ui.text }]}
            >
              Switch facility
            </Text>
            <Text
              style={[
                styles.facilitySheetSubtitle,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Choose a facility to continue.
            </Text>
          </View>

          <View
            style={[
              styles.facilitySheetList,
              { borderColor: Colors.ui.separator },
            ]}
          >
            {facilities.map((facility, index) => (
              <View key={facility.id}>
                <TouchableOpacity
                  style={styles.facilitySheetRow}
                  activeOpacity={facility.isCurrent ? 1 : 0.6}
                  disabled={facility.isCurrent}
                  onPress={() => performSwitchFacility(facility)}
                >
                  <View style={styles.facilitySheetRowLeft}>
                    <View
                      style={[
                        styles.facilitySheetIcon,
                        { backgroundColor: Colors.ui.background },
                      ]}
                    >
                      <Ionicons
                        name="business-outline"
                        size={20}
                        color={
                          facility.isCurrent
                            ? Colors.ui.textSecondary
                            : Colors.ui.text
                        }
                      />
                    </View>
                    <View style={styles.facilitySheetText}>
                      <Text
                        style={[
                          styles.facilitySheetFacilityName,
                          {
                            color: facility.isCurrent
                              ? Colors.ui.textSecondary
                              : Colors.ui.text,
                          },
                        ]}
                      >
                        {facility.name}
                      </Text>
                      {facility.isCurrent && (
                        <Text
                          style={[
                            styles.facilitySheetCurrentLabel,
                            { color: Colors.ui.textSecondary },
                          ]}
                        >
                          Current facility
                        </Text>
                      )}
                    </View>
                  </View>
                  <Ionicons
                    name={
                      facility.isCurrent
                        ? "checkmark-circle"
                        : "chevron-forward"
                    }
                    size={22}
                    color={
                      facility.isCurrent
                        ? Colors.green.medium
                        : Colors.ui.textSecondary
                    }
                  />
                </TouchableOpacity>
                {index < facilities.length - 1 && (
                  <View
                    style={[
                      styles.facilitySheetSeparator,
                      { backgroundColor: Colors.ui.separator },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.facilitySheetCancel,
              {
                backgroundColor: Colors.ui.background,
                borderColor: Colors.ui.separator,
              },
            ]}
            activeOpacity={0.6}
            onPress={() => facilitySheetRef.current?.dismiss()}
          >
            <Text
              style={[
                styles.facilitySheetCancelText,
                { color: Colors.ui.text },
              ]}
            >
              Cancel
            </Text>
          </TouchableOpacity>
        </BottomSheetScrollView>
      </BottomSheetModal>
      <Modal
        visible={isSwitchingFacility}
        animationType="fade"
        presentationStyle="fullScreen"
        statusBarTranslucent
        onRequestClose={() => undefined}
      >
        <View
          style={[
            styles.switchingContainer,
            { backgroundColor: Colors.ui.background },
          ]}
        >
          <ActivityIndicator size="large" color={Colors.blue.medium} />
          <Text style={[styles.switchingTitle, { color: Colors.ui.text }]}>
            Switching to {switchingFacilityName}
          </Text>
          <Text
            style={[
              styles.switchingSubtitle,
              { color: Colors.ui.textSecondary },
            ]}
          >
            Loading your facility workspace
          </Text>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
  },
  userSectionContainer: {
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 10,
    overflow: "hidden",
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 80,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  userName: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 2,
  },
  userSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 6,
    marginLeft: 20,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  sectionContainer: {
    borderRadius: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: "hidden",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
  },
  listItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  listItemIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  listItemTextContainer: {
    flex: 1,
  },
  listItemLabel: {
    fontSize: 17,
    fontWeight: "400",
  },
  listItemSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  listItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
    marginRight: 0,
  },
  logoutSection: {
    marginTop: 8,
  },
  switchingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  switchingTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 18,
    textAlign: "center",
  },
  switchingSubtitle: {
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  facilitySheetContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 36,
  },
  facilitySheetHeader: {
    marginBottom: 18,
  },
  facilitySheetTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  facilitySheetSubtitle: {
    fontSize: 15,
    marginTop: 6,
  },
  facilitySheetList: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    overflow: "hidden",
  },
  facilitySheetRow: {
    minHeight: 68,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  facilitySheetRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  facilitySheetIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  facilitySheetText: {
    flex: 1,
  },
  facilitySheetFacilityName: {
    fontSize: 17,
    fontWeight: "500",
  },
  facilitySheetCurrentLabel: {
    fontSize: 13,
    marginTop: 3,
  },
  facilitySheetSeparator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 62,
  },
  facilitySheetCancel: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    marginTop: 14,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  facilitySheetCancelText: {
    fontSize: 17,
    fontWeight: "600",
  },
  contactButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: "center",
  },
  logoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: "center",
  },
  logoutContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactText: {
    fontSize: 17,
    fontWeight: "400",
  },
  logoutText: {
    fontSize: 17,
    fontWeight: "400",
    color: "#FF3B30",
  },
  versionContainer: {
    alignItems: "center",
    paddingVertical: 8,
    marginBottom: 20,
  },
  versionText: {
    fontSize: 13,
  },
  reportBugText: {
    fontSize: 13,
    marginTop: 8,
  },
});
