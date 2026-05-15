import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import { BottomButtonBar } from "shared/components/ui";
import { toast } from "sonner-native";
import { useIncidentDetails } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserProfile } from "src/stores";
import { useIncidentActions, useIncidentState } from "src/stores/incidentStore";

export default function CloseIncidentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const Colors = useThemeColors();
  const userProfile = useUserProfile();
  const { selectedFollowerIds } = useIncidentState();
  const { setSelectedFollowerIds, reset } = useIncidentActions();

  const { incident, isLoading, closeIncident, isClosing } = useIncidentDetails(
    id!,
    {},
    userProfile?.id,
  );

  useEffect(() => {
    if (incident) {
      reset();
      const currentFollowerIds = (incident.followers || [])
        .map((f) => f.id)
        .filter((fId): fId is string => Boolean(fId));
      setSelectedFollowerIds(new Set(currentFollowerIds));
    }
  }, [incident?.id, reset, setSelectedFollowerIds]);

  const handleConfirm = async () => {
    if (!id) return;

    try {
      await closeIncident({
        incidentId: id,
        data: { followerIds: Array.from(selectedFollowerIds) },
      });

      toast.success("Incident closed");
      router.back();
    } catch {
      toast.error("Failed to close incident");
    }
  };

  if (isLoading || !incident) {
    return (
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <Spinner />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: Colors.iconBg.red },
            ]}
          >
            <Feather name="lock" size={24} color={Colors.red.medium} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: Colors.ui.text }]}>
              Close Incident
            </Text>
            <Text style={[styles.subtitle, { color: Colors.ui.textMuted }]}>
              Review access before closing
            </Text>
          </View>
        </View>

        <View style={styles.infoBoxContainer}>
          <View
            style={[
              styles.infoBox,
              {
                backgroundColor: Colors.iconBg.red,
                borderColor: Colors.red.medium + "30",
              },
            ]}
          >
            <Text style={[styles.infoTitle, { color: Colors.red.medium }]}>
              After closing:
            </Text>
            <View style={styles.bulletPoints}>
              <Text style={[styles.bulletPoint, { color: Colors.red.medium }]}>
                • Only users with incident access and selected followers can
                view
              </Text>
              <Text style={[styles.bulletPoint, { color: Colors.red.medium }]}>
                • Accessible via List → Incidents → Completed
              </Text>
              <Text style={[styles.bulletPoint, { color: Colors.red.medium }]}>
                • Incident record is permanently retained
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.section}>
            <Text
              style={[styles.sectionHeader, { color: Colors.ui.textMuted }]}
            >
              WHO RETAINS ACCESS
            </Text>
            <View
              style={[
                styles.accessCard,
                {
                  backgroundColor: Colors.iconBg.red,
                  borderColor: Colors.red.medium + "20",
                },
              ]}
            >
              <View style={styles.accessContent}>
                <View
                  style={[
                    styles.shieldIconContainer,
                    { backgroundColor: Colors.red.medium },
                  ]}
                >
                  <Feather name="shield" size={20} color="#FFFFFF" />
                </View>
                <View style={styles.accessTextContainer}>
                  <Text
                    style={[styles.accessName, { color: Colors.red.medium }]}
                  >
                    Users with Incident Access
                  </Text>
                  <Text
                    style={[
                      styles.accessSubtext,
                      { color: Colors.ui.textMuted },
                    ]}
                  >
                    Always have access
                  </Text>
                </View>
              </View>
              <Feather name="lock" size={18} color={Colors.ui.text} />
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.section}>
            <Text
              style={[styles.sectionHeader, { color: Colors.ui.textMuted }]}
            >
              FOLLOWERS
            </Text>
            <TouchableOpacity
              style={[
                styles.followersCard,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                },
              ]}
              onPress={() => {
                router.push(`/incidents/${id}/close-incident-followers` as any);
              }}
              disabled={isClosing}
            >
              <View style={styles.followersCardContent}>
                <View style={styles.followersInfo}>
                  <Text
                    style={[styles.followersCount, { color: Colors.ui.text }]}
                  >
                    {selectedFollowerIds.size > 0
                      ? `${selectedFollowerIds.size} follower${
                          selectedFollowerIds.size > 1 ? "s" : ""
                        } selected`
                      : "No followers selected"}
                  </Text>
                  <Text
                    style={[
                      styles.followersSubtext,
                      { color: Colors.ui.textMuted },
                    ]}
                  >
                    Tap to select who can view this incident
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={Colors.ui.textMuted}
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
        isLoading={isClosing}
        variant="danger"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 12,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 19,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "400",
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
  infoBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  bulletPoints: {
    gap: 6,
  },
  bulletPoint: {
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
  },
  sectionContainer: {
    paddingHorizontal: 20,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  accessCard: {
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },
  accessContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  shieldIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  accessTextContainer: {
    flex: 1,
    gap: 2,
  },
  accessName: {
    fontSize: 16,
    fontWeight: "600",
  },
  accessSubtext: {
    fontSize: 13,
    fontWeight: "400",
  },
  followersCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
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
  followersCount: {
    fontSize: 15,
    fontWeight: "500",
  },
  followersSubtext: {
    fontSize: 13,
    fontWeight: "400",
  },
});
