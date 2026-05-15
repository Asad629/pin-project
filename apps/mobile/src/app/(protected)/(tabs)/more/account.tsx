import { useActionSheet } from "@expo/react-native-action-sheet";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import useProfilePicture from "hooks/users/useProfilePicture";
import useUserAutoFollowLocations from "hooks/users/useUserAutoFollowLocations";
import useUserServices from "hooks/users/useUserServices";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  DepartmentIcon,
  InfoSection,
  ProfilePictureViewer,
  Spinner,
  UserAvatar,
} from "shared/components";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

interface ContactRowProps {
  icon: (color: string) => React.ReactNode;
  label: string;
  value: string;
  iconBg: string;
  iconColor: string;
  showBorder?: boolean;
  onPress?: () => void;
}

function ContactRow({
  icon,
  label,
  value,
  iconBg,
  iconColor,
  showBorder,
  onPress,
}: ContactRowProps) {
  const Colors = useThemeColors();

  const content = (
    <View
      style={[
        styles.row,
        showBorder && [
          styles.borderTop,
          { borderTopColor: Colors.ui.separator },
        ],
      ]}
    >
      <View style={[styles.rowIconContainer, { backgroundColor: iconBg }]}>
        {icon(iconColor)}
      </View>
      <View style={styles.rowTextContainer}>
        <Text style={[styles.rowLabel, { color: Colors.ui.textSecondary }]}>
          {label}
        </Text>
        <Text
          selectable
          style={[
            styles.rowValue,
            { color: onPress ? Colors.blue.medium : Colors.ui.text },
          ]}
        >
          {value}
        </Text>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        android_ripple={{ color: Colors.ui.separator }}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

interface DetailRowProps {
  label: string;
  value: string;
  showBorder?: boolean;
  mono?: boolean;
}

function DetailRow({ label, value, showBorder, mono }: DetailRowProps) {
  const Colors = useThemeColors();

  return (
    <View
      style={[
        styles.detailItem,
        showBorder && [
          styles.borderTop,
          { borderTopColor: Colors.ui.separator },
        ],
      ]}
    >
      <Text style={[styles.rowLabel, { color: Colors.ui.textSecondary }]}>
        {label}
      </Text>
      <Text
        selectable={mono}
        style={[
          styles.rowValue,
          { color: Colors.ui.text },
          mono && styles.monoText,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

interface AccessRowProps {
  icon: React.ReactNode;
  label: string;
  showBorder?: boolean;
}

function AccessRow({ icon, label, showBorder }: AccessRowProps) {
  const Colors = useThemeColors();

  return (
    <View
      style={[
        styles.row,
        showBorder && [
          styles.borderTop,
          { borderTopColor: Colors.ui.separator },
        ],
      ]}
    >
      <View style={styles.accessIconContainer}>{icon}</View>
      <Text style={[styles.accessLabel, { color: Colors.ui.text }]}>
        {label}
      </Text>
    </View>
  );
}

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const router = useRouter();
  const { user, isLoadingUser } = useUserServices();
  const { data: autoFollowLocations = [], isLoading: isLoadingAutoFollow } =
    useUserAutoFollowLocations();
  const { isUploading, pickFromLibrary, takePhoto, removePhoto } =
    useProfilePicture();
  const { showActionSheetWithOptions } = useActionSheet();
  const [viewerVisible, setViewerVisible] = useState(false);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Account" });
  }, []);

  const showPhotoOptions = useCallback(() => {
    const hasPhoto = !!user?.profilePicture;
    const options = hasPhoto
      ? ["Take Photo", "Choose from Library", "Remove Photo", "Cancel"]
      : ["Take Photo", "Choose from Library", "Cancel"];
    const cancelButtonIndex = options.length - 1;
    const destructiveButtonIndex = hasPhoto ? 2 : undefined;

    showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex,
        destructiveButtonIndex,
        title: "Profile Picture",
      },
      (buttonIndex) => {
        if (buttonIndex === 0) {
          takePhoto();
        } else if (buttonIndex === 1) {
          pickFromLibrary();
        } else if (hasPhoto && buttonIndex === 2) {
          removePhoto();
        }
      },
    );
  }, [
    user?.profilePicture,
    showActionSheetWithOptions,
    takePhoto,
    pickFromLibrary,
    removePhoto,
  ]);

  const handleAvatarPress = useCallback(() => {
    if (user?.profilePicture) {
      setViewerVisible(true);
    } else {
      showPhotoOptions();
    }
  }, [user?.profilePicture, showPhotoOptions]);

  const handleViewerChangePhoto = useCallback(() => {
    setViewerVisible(false);
    setTimeout(() => showPhotoOptions(), 300);
  }, [showPhotoOptions]);

  const handleViewerRemovePhoto = useCallback(() => {
    setViewerVisible(false);
    removePhoto();
  }, [removePhoto]);

  const handleEmailPress = async (email: string) => {
    try {
      const url = `mailto:${email}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) await Linking.openURL(url);
    } catch (error) {
      console.log("Unable to open email URL:", error);
    }
  };

  const handlePhonePress = async (phone: string) => {
    try {
      const url = `tel:${phone}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) await Linking.openURL(url);
    } catch (error) {
      console.log("Unable to open phone URL:", error);
    }
  };

  if (isLoadingUser) {
    return <Spinner />;
  }

  const departments = user?.departments || [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={{
        paddingTop: 8,
        paddingBottom: insets.bottom + 20,
        paddingHorizontal: 20,
      }}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      bounces
    >
      <View style={[styles.headerCard, { backgroundColor: Colors.ui.card }]}>
        <Pressable onPress={handleAvatarPress} style={styles.avatarWrapper}>
          <UserAvatar user={user} size={48} />
          {isUploading ? (
            <View style={styles.avatarOverlay}>
              <ActivityIndicator color="white" size="small" />
            </View>
          ) : (
            <View style={styles.cameraIconWrapper}>
              <View
                style={[
                  styles.cameraIcon,
                  { backgroundColor: Colors.blue.medium },
                ]}
              >
                <Ionicons name="camera" size={10} color="white" />
              </View>
            </View>
          )}
        </Pressable>
        <View style={styles.headerInfo}>
          <Text
            style={[styles.profileName, { color: Colors.ui.text }]}
            numberOfLines={2}
          >
            {user ? getFullName(user) : ""}
          </Text>
          <Text
            style={[styles.profileRole, { color: Colors.ui.textSecondary }]}
          >
            {user?.role.name ?? "User"}
          </Text>
        </View>
      </View>

      <InfoSection title="ROLE & ACCESS">
        <AccessRow
          icon={
            <Ionicons name="person-outline" size={18} color={Colors.ui.text} />
          }
          label={user?.role.name ?? "User"}
        />
      </InfoSection>

      <InfoSection title="CONTACT INFORMATION">
        {user?.email && (
          <ContactRow
            icon={(color) => <Ionicons name="mail" size={18} color={color} />}
            label="Email"
            value={user.email}
            iconBg={Colors.blue.background}
            iconColor={Colors.blue.dark}
            onPress={() => handleEmailPress(user.email)}
          />
        )}
        {user?.phone && (
          <ContactRow
            icon={(color) => <Ionicons name="call" size={18} color={color} />}
            label="Phone"
            value={user.phone}
            iconBg={Colors.green.background}
            iconColor={Colors.green.icon}
            showBorder={!!user?.email}
            onPress={() => handlePhonePress(user.phone)}
          />
        )}
      </InfoSection>

      <InfoSection title={`TEAMS (${departments.length})`}>
        {departments.length > 0 ? (
          <View style={styles.compactList}>
            {departments.map((dept) => (
              <View key={dept.id} style={styles.compactRow}>
                <DepartmentIcon
                  department={dept}
                  containerSize={24}
                  size={14}
                />
                <Text
                  style={[styles.compactText, { color: Colors.ui.text }]}
                  numberOfLines={1}
                >
                  {dept.name}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.compactRow}>
            <Text
              style={[styles.compactText, { color: Colors.ui.textSecondary }]}
            >
              No team assigned
            </Text>
          </View>
        )}
      </InfoSection>

      <InfoSection
        title={`AUTO-FOLLOW LOCATIONS (${autoFollowLocations.length})`}
      >
        {isLoadingAutoFollow ? (
          <View style={styles.compactRow}>
            <ActivityIndicator color={Colors.ui.textSecondary} />
          </View>
        ) : autoFollowLocations.length > 0 ? (
          <View style={styles.compactList}>
            {autoFollowLocations.map((loc) => (
              <Pressable
                key={loc.id}
                onPress={() => router.push(`/locations/${loc.id}`)}
                android_ripple={{ color: Colors.ui.separator }}
              >
                <View style={styles.compactRow}>
                  <Text
                    style={[styles.compactText, { color: Colors.ui.text }]}
                    numberOfLines={1}
                  >
                    {loc.name}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={Colors.ui.textSecondary}
                  />
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.compactRow}>
            <Text
              style={[styles.compactText, { color: Colors.ui.textSecondary }]}
            >
              No auto-follow locations
            </Text>
          </View>
        )}
        <View
          style={[
            styles.captionContainer,
            { borderTopColor: Colors.ui.separator },
          ]}
        >
          <Text
            style={[styles.captionText, { color: Colors.ui.textSecondary }]}
          >
            Pins created at these locations are automatically added to your
            followed list. Configured by an admin in the Pin web app.
          </Text>
        </View>
      </InfoSection>

      <InfoSection title="DETAILS">
        <DetailRow label="User ID" value={user?.id || "N/A"} mono />
        <DetailRow
          label="Member Since"
          value={
            user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "N/A"
          }
          showBorder
        />
      </InfoSection>

      {user?.profilePicture && (
        <ProfilePictureViewer
          visible={viewerVisible}
          imageUrl={user.profilePicture}
          isUploading={isUploading}
          onClose={() => setViewerVisible(false)}
          onChangePhoto={handleViewerChangePhoto}
          onRemovePhoto={handleViewerRemovePhoto}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerCard: {
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  headerInfo: {
    marginLeft: 14,
    flex: 1,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraIconWrapper: {
    position: "absolute",
    bottom: -2,
    right: -2,
  },
  cameraIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  profileName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 2,
  },
  profileRole: {
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  rowIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  rowTextContainer: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: "400",
  },
  accessIconContainer: {
    width: 28,
    alignItems: "center",
    marginRight: 12,
  },
  accessLabel: {
    fontSize: 16,
    fontWeight: "400",
  },
  borderTop: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  compactList: {
    paddingVertical: 6,
  },
  compactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  compactText: {
    fontSize: 14,
    flex: 1,
  },
  detailItem: {
    padding: 16,
  },
  monoText: {
    fontFamily: "Courier",
    fontSize: 13,
  },
  captionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  captionText: {
    fontSize: 12,
    lineHeight: 16,
  },
});
