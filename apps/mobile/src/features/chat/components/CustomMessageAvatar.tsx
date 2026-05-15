import { Image, StyleSheet, Text, View } from "react-native";
import { getInitials } from "shared/utils/getInitials";
import { useMessageContext } from "stream-chat-expo";
import type { StreamChatUser } from "../types";

const AVATAR_COLOR = "#64748B";

function CustomMessageAvatar() {
  const { message, alignment, lastGroupMessage, showAvatar } =
    useMessageContext();

  if (!(typeof showAvatar === "boolean" ? showAvatar : lastGroupMessage)) {
    return <View style={styles.avatarSpacer} />;
  }

  const name = message.user?.name || message.user?.id || "Unknown";
  const user = message.user as StreamChatUser | undefined;

  return (
    <View
      style={alignment === "right" ? styles.avatarRight : styles.avatarLeft}
    >
      {user?.image ? (
        <Image source={{ uri: user.image }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, { backgroundColor: AVATAR_COLOR }]}>
          <Text style={styles.avatarText}>{getInitials(name)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatarLeft: {
    marginRight: 8,
    position: "relative",
  },
  avatarRight: {
    marginLeft: 8,
    position: "relative",
  },
  avatarSpacer: {
    width: 32,
    marginRight: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 12,
    fontWeight: "600",
    color: "white",
  },
});

export default CustomMessageAvatar;
