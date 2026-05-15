import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { Spinner } from "shared/components";
import { BottomButtonBar } from "shared/components/ui";
import { toast } from "sonner-native";
import usePinDetails from "src/hooks/pins/usePinDetails";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useIncidentActions, useIncidentState } from "src/stores/incidentStore";

export default function MarkCompleteIncidentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const { selectedFollowerIds } = useIncidentState();
  const { setSelectedFollowerIds, reset } = useIncidentActions();

  const {
    pin: pinDetails,
    isLoading: isPinLoading,
    resolve,
    isResolving,
  } = usePinDetails(id!);

  const currentFollowers = pinDetails?.followers || [];

  useEffect(() => {
    if (pinDetails) {
      reset();
      const currentFollowerIds = currentFollowers
        .map((f) => f.id)
        .filter((id): id is string => Boolean(id));
      setSelectedFollowerIds(new Set(currentFollowerIds));
    }
  }, [pinDetails?.id, reset, setSelectedFollowerIds, currentFollowers]);

  const handleConfirm = async () => {
    if (!id) return;

    try {
      await resolve({
        pinId: id,
        noteContent: "",
        mediaIds: [],
        timeSpentMinutes: undefined,
        followerIds: Array.from(selectedFollowerIds),
      });

      toast.error("Incident closed");
      router.back();
    } catch {
      toast.error("Failed to close incident");
    }
  };

  if (isPinLoading || !pinDetails) {
    return (
      <View style={styles.container}>
        <Spinner />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={dynamicStyles.pinIcon}>
            <Feather name="x-circle" size={24} color={colors.red.medium} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={dynamicStyles.title}>Close Incident</Text>
            <Text style={dynamicStyles.subtitle}>
              Review access before closing
            </Text>
          </View>
        </View>

        <View style={styles.infoBoxContainer}>
          <View style={dynamicStyles.infoBox}>
            <Text style={dynamicStyles.infoTitle}>After closing:</Text>
            <View style={styles.bulletPoints}>
              <Text style={dynamicStyles.bulletPoint}>
                • Only users with incident access and selected followers can
                view
              </Text>
              <Text style={dynamicStyles.bulletPoint}>
                • Accessible via List → Incidents → Completed
              </Text>
              <Text style={dynamicStyles.bulletPoint}>
                • Incident record is permanently retained
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.section}>
            <Text style={dynamicStyles.sectionHeader}>WHO RETAINS ACCESS</Text>
            <View style={dynamicStyles.assigneeCard}>
              <View style={styles.assigneeContent}>
                <View style={dynamicStyles.shieldIconContainer}>
                  <Feather name="shield" size={20} color={colors.white} />
                </View>
                <View style={styles.assigneeTextContainer}>
                  <Text style={dynamicStyles.assigneeName}>
                    Users with Incident Access
                  </Text>
                  <Text style={dynamicStyles.assigneeSubtext}>
                    Always have access
                  </Text>
                </View>
              </View>
              <Feather name="lock" size={18} color={colors.gray.darkest} />
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.section}>
            <Text style={dynamicStyles.sectionHeader}>FOLLOWERS</Text>
            <TouchableOpacity
              style={dynamicStyles.followersCard}
              onPress={() => {
                router.push(
                  `/(protected)/pins/${id}/convert-to-incident-followers` as any,
                );
              }}
              disabled={isResolving}
            >
              <View style={styles.followersCardContent}>
                <View style={styles.followersInfo}>
                  <Text style={dynamicStyles.followersCount}>
                    {selectedFollowerIds.size > 0
                      ? `${selectedFollowerIds.size} follower${
                          selectedFollowerIds.size > 1 ? "s" : ""
                        } selected`
                      : "No followers selected"}
                  </Text>
                  <Text style={dynamicStyles.followersSubtext}>
                    Tap to select who can view this incident
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={colors.gray.medium}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <BottomButtonBar
        onCancel={() => router.back()}
        onConfirm={handleConfirm}
        confirmText="Close Incident"
        isLoading={isResolving}
        variant="danger"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 12,
  },
  titleContainer: {
    flex: 1,
    gap: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    gap: 16,
  },
  infoBoxContainer: {
    paddingHorizontal: 20,
  },
  bulletPoints: {
    gap: 6,
  },
  sectionContainer: {
    paddingHorizontal: 20,
  },
  section: {
    gap: 12,
  },
  assigneeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  assigneeTextContainer: {
    flex: 1,
    gap: 2,
  },
  followersCardContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  followersInfo: {
    flex: 1,
    gap: 4,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    pinIcon: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: colors.red.lightest,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      fontSize: 19,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    subtitle: {
      fontSize: 14,
      fontWeight: "400",
      color: colors.gray.medium,
    },
    infoBox: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: colors.red.lightest,
      borderWidth: 1,
      borderColor: colors.red.medium + "30",
    },
    infoTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.red.medium,
      marginBottom: 8,
    },
    bulletPoint: {
      fontSize: 14,
      fontWeight: "400",
      color: colors.red.medium,
      lineHeight: 20,
    },
    sectionHeader: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.gray.medium,
      letterSpacing: 0.5,
      textTransform: "uppercase",
      marginBottom: 4,
    },
    assigneeCard: {
      backgroundColor: colors.red.lightest,
      borderRadius: 12,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderWidth: 1,
      borderColor: colors.red.light,
    },
    shieldIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.red.medium,
      alignItems: "center",
      justifyContent: "center",
    },
    assigneeName: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.red.medium,
    },
    assigneeSubtext: {
      fontSize: 13,
      fontWeight: "400",
      color: colors.gray.medium,
    },
    followersCard: {
      backgroundColor: "white",
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.gray.divider,
      marginTop: 8,
    },
    followersCount: {
      fontSize: 15,
      fontWeight: "500",
      color: colors.gray.darkest,
    },
    followersSubtext: {
      fontSize: 13,
      fontWeight: "400",
      color: colors.gray.medium,
    },
  });
