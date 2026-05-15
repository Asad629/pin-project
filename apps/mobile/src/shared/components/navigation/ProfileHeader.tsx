import { Link } from "expo-router";
import React from "react";
import { StyleSheet } from "react-native";
import { UserAvatar } from "shared/components/people";
import { useUserProfile } from "src/stores";

export const ProfileHeader = () => {
  const userProfile = useUserProfile();

  return (
    <Link href="/more" style={styles.container}>
      <UserAvatar user={userProfile} />
    </Link>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
});

export default ProfileHeader;
