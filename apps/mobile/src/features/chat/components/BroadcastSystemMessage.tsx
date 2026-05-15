import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { formatChatTimestamp } from "shared/utils/dateUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  deleteBroadcastMessage,
  editBroadcastMessage,
} from "src/services/chat";
import { useUserProfile } from "src/stores";
import type { Attachment } from "stream-chat";
import { useMessageContext } from "stream-chat-expo";

type Styles = ReturnType<typeof createStyles>;

function renderImageAttachment(
  attachment: Attachment,
  index: number,
  styles: Styles,
) {
  const uri =
    attachment.image_url || attachment.thumb_url || attachment.asset_url;
  if (!uri) return null;

  return (
    <Image
      key={`img-${index}`}
      source={{ uri }}
      style={styles.image}
      resizeMode="cover"
    />
  );
}

function renderFileAttachment(
  attachment: Attachment,
  index: number,
  themeColors: ColorPalette,
  styles: Styles,
) {
  return (
    <Pressable
      key={`file-${index}`}
      style={[styles.fileRow, { backgroundColor: themeColors.ui.card }]}
      onPress={() =>
        attachment.asset_url && Linking.openURL(attachment.asset_url)
      }
    >
      <View
        style={[styles.fileIcon, { backgroundColor: themeColors.iconBg.blue }]}
      >
        <Feather name="file-text" size={18} color={themeColors.blue.medium} />
      </View>
      <View style={styles.fileInfo}>
        <Text
          style={[styles.fileName, { color: themeColors.ui.text }]}
          numberOfLines={1}
        >
          {attachment.title || attachment.fallback || "File"}
        </Text>
        {attachment.file_size ? (
          <Text
            style={[styles.fileSize, { color: themeColors.ui.textSecondary }]}
          >
            {Math.round(Number(attachment.file_size) / 1024)} KB
          </Text>
        ) : null}
      </View>
      <Feather name="download" size={18} color={themeColors.ui.textSecondary} />
    </Pressable>
  );
}

function BroadcastSystemMessage() {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  const { message } = useMessageContext();
  const userProfile = useUserProfile();
  const isChatAdmin =
    userProfile?.role.permissions.includes("chat.broadcast") ?? false;
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editText, setEditText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const textInputRef = useRef<TextInput>(null);

  const timeString = message.created_at
    ? formatChatTimestamp(new Date(message.created_at))
    : "";
  const attachments = message.attachments || [];
  const imageAttachments = attachments.filter((a) => a.type === "image");
  const fileAttachments = attachments.filter((a) => a.type !== "image");

  function handleLongPress() {
    if (!isChatAdmin) return;

    Alert.alert("Message Actions", undefined, [
      {
        text: "Edit Message",
        onPress: handleOpenEdit,
      },
      {
        text: "Delete Message",
        style: "destructive",
        onPress: () => {
          Alert.alert(
            "Delete Announcement",
            "Are you sure you want to delete this announcement?",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                  try {
                    await deleteBroadcastMessage(message.id);
                  } catch {
                    Alert.alert("Error", "Failed to delete message");
                  }
                },
              },
            ],
          );
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  async function handleSaveEdit() {
    if (!editText.trim() || editText === message.text) {
      setEditModalVisible(false);
      return;
    }
    setIsSaving(true);
    try {
      await editBroadcastMessage(message.id, editText);
      setEditModalVisible(false);
    } catch {
      Alert.alert("Error", "Failed to edit message");
    } finally {
      setIsSaving(false);
    }
  }

  function handleOpenEdit() {
    setEditText(message.text || "");
    setEditModalVisible(true);
    setTimeout(() => textInputRef.current?.focus(), 100);
  }

  return (
    <>
      <Pressable
        onLongPress={isChatAdmin ? handleLongPress : undefined}
        delayLongPress={500}
      >
        <View style={styles.wrapper}>
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.blue.lightest },
            ]}
          >
            <View style={[styles.body, { borderColor: themeColors.ui.border }]}>
              <View style={styles.header}>
                <Text
                  style={[styles.senderName, { color: themeColors.ui.text }]}
                >
                  Pin
                </Text>
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={18}
                  color={themeColors.blue.medium}
                />
              </View>
              {imageAttachments.length > 0 && (
                <View style={styles.imageSection}>
                  {imageAttachments.map((a, i) =>
                    renderImageAttachment(a, i, styles),
                  )}
                </View>
              )}
              {message.text ? (
                <Text
                  style={[styles.messageText, { color: themeColors.ui.text }]}
                >
                  {message.text}
                </Text>
              ) : null}
              {fileAttachments.length > 0 && (
                <View style={styles.fileAttachments}>
                  {fileAttachments.map((attachment, index) =>
                    renderFileAttachment(
                      attachment,
                      index,
                      themeColors,
                      styles,
                    ),
                  )}
                </View>
              )}
              <Text
                style={[
                  styles.timestamp,
                  { color: themeColors.ui.textSecondary },
                ]}
              >
                {timeString}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>

      <PageSheetModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        onConfirm={handleSaveEdit}
        title="Edit Announcement"
        confirmDisabled={isSaving || !editText.trim()}
      >
        <View style={styles.editContent}>
          <TextInput
            ref={textInputRef}
            style={[
              styles.editInput,
              {
                color: themeColors.ui.text,
                backgroundColor: themeColors.ui.background,
                borderColor: themeColors.ui.border,
              },
            ]}
            value={editText}
            onChangeText={setEditText}
            multiline
            textAlignVertical="top"
            placeholder="Enter announcement text..."
            placeholderTextColor={themeColors.ui.textSecondary}
          />
        </View>
      </PageSheetModal>
    </>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: {
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    card: {
      maxWidth: "88%",
      flexDirection: "row",
      backgroundColor: colors.blue.lightest,
      borderRadius: 8,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 1,
      elevation: 1,
    },
    body: {
      flex: 1,
      borderWidth: 1,
      borderRadius: 8,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 12,
      paddingTop: 10,
      paddingBottom: 4,
    },
    senderName: {
      fontSize: 16,
      fontWeight: "700",
    },
    imageSection: {
      marginTop: 4,
    },
    image: {
      width: "100%",
      height: 220,
    },
    messageText: {
      fontSize: 15,
      lineHeight: 21,
      paddingHorizontal: 12,
      paddingTop: 8,
    },
    timestamp: {
      fontSize: 11,
      alignSelf: "flex-end",
      paddingHorizontal: 12,
      paddingBottom: 8,
      paddingTop: 4,
    },
    fileAttachments: {
      paddingHorizontal: 12,
      paddingTop: 8,
      gap: 4,
    },
    fileRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 10,
      borderRadius: 8,
    },
    fileIcon: {
      width: 36,
      height: 36,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    fileInfo: {
      flex: 1,
    },
    fileName: {
      fontSize: 13,
      fontWeight: "500",
    },
    fileSize: {
      fontSize: 11,
      marginTop: 1,
    },
    editContent: {
      flex: 1,
      padding: 16,
    },
    editInput: {
      height: 120,
      padding: 12,
      fontSize: 16,
      textAlignVertical: "top",
      borderWidth: 1,
      borderRadius: 8,
    },
  });

export default BroadcastSystemMessage;
