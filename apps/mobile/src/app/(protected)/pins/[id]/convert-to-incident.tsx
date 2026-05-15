import { Feather } from "@expo/vector-icons";
import { getSubcategoriesForType } from "@pin/contracts/entities";
import type { IncidentType } from "@pin/contracts/incidents";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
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
import IncidentSubcategorySelector from "src/features/create-incident/components/IncidentSubcategorySelector";
import IncidentTypeSelector from "src/features/create-incident/components/IncidentTypeSelector";
import usePinDetails from "src/hooks/pins/usePinDetails";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useIncidentActions, useIncidentState } from "src/stores/incidentStore";
import { useUserProfile } from "src/stores/userProfileStore";

export default function ConvertToIncidentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const Colors = useThemeColors();
  const userProfile = useUserProfile();

  const { incidentType, incidentSubcategory, selectedFollowerIds } =
    useIncidentState();
  const {
    setIncidentType,
    setIncidentSubcategory,
    setSelectedFollowerIds,
    reset,
  } = useIncidentActions();

  const {
    pin: pinDetails,
    isLoading: isPinLoading,
    convertToIncident,
    isConvertingToIncident,
  } = usePinDetails(id!);

  const handleTypeChange = (type: IncidentType | null) => {
    setIncidentType(type);
    if (type) {
      const subcategories = getSubcategoriesForType(type);
      setIncidentSubcategory(subcategories[0] ?? null);
    }
  };

  useEffect(() => {
    if (pinDetails) {
      reset();
      const currentFollowers = pinDetails.followers || [];
      const currentFollowerIds = currentFollowers
        .map((f) => f.id)
        .filter((id): id is string => Boolean(id));
      const defaultFollowerIds = new Set(currentFollowerIds);
      if (userProfile?.id) {
        defaultFollowerIds.add(userProfile.id);
      }
      handleTypeChange("SECURITY");
      setSelectedFollowerIds(defaultFollowerIds);
    }
  }, [
    pinDetails?.id,
    reset,
    setIncidentType,
    setIncidentSubcategory,
    setSelectedFollowerIds,
    pinDetails,
    userProfile?.id,
  ]);

  const handleConfirm = async () => {
    if (!incidentType || !incidentSubcategory || !id) return;

    const followerIds = Array.from(selectedFollowerIds);

    try {
      await convertToIncident({
        pinId: id,
        incidentType,
        incidentSubcategory,
        followerIds,
      });

      toast.success("Pin converted to incident");
      router.back();
    } catch {
      toast.error("Failed to convert pin to incident");
    }
  };

  if (isPinLoading || !pinDetails || isConvertingToIncident) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.ui.card }]}>
        <Spinner />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.card }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[styles.pinIcon, { backgroundColor: Colors.red.lightest }]}
          >
            <Feather name="flag" size={24} color={Colors.red.medium} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: Colors.ui.text }]}>
              Convert to Incident Pin
            </Text>
            <Text style={[styles.subtitle, { color: Colors.ui.textSecondary }]}>
              This pin will become an incident
            </Text>
          </View>
        </View>
        <View style={styles.warningBoxContainer}>
          <View
            style={[
              styles.warningBox,
              {
                backgroundColor: Colors.orange.lightest,
                borderColor: Colors.orange.medium + "30",
              },
            ]}
          >
            <Text style={[styles.warningTitle, { color: Colors.orange.dark }]}>
              What changes:
            </Text>
            <View style={styles.bulletPoints}>
              <Text style={[styles.bulletPoint, { color: Colors.orange.dark }]}>
                • Only Incidents team and followers can view
              </Text>
              <Text style={[styles.bulletPoint, { color: Colors.orange.dark }]}>
                • This action cannot be undone
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.section}>
            <IncidentTypeSelector
              selectedType={incidentType}
              onSelect={handleTypeChange}
            />
          </View>
        </View>

        {incidentType && (
          <View style={styles.sectionContainer}>
            <View style={styles.section}>
              <IncidentSubcategorySelector
                incidentType={incidentType as IncidentType}
                selectedSubcategory={incidentSubcategory}
                onSelect={setIncidentSubcategory}
              />
            </View>
          </View>
        )}

        <View style={styles.sectionContainer}>
          <View style={styles.section}>
            <Text
              style={[styles.sectionHeader, { color: Colors.ui.textSecondary }]}
            >
              FOLLOWERS (WHO CAN VIEW)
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
                router.push(
                  `/(protected)/pins/${id}/convert-to-incident-followers` as any,
                );
              }}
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
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Tap to select who can view this incident
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={Colors.ui.textSecondary}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <BottomButtonBar
        onCancel={() => router.back()}
        onConfirm={handleConfirm}
        confirmText="Convert"
        confirmDisabled={!incidentType || !incidentSubcategory}
        variant="destructive"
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
  pinIcon: {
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
  warningBoxContainer: {
    paddingHorizontal: 20,
  },
  warningBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  warningTitle: {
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
