import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, {
  MutableRefObject,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  AutoCompleteInput,
  useMessageComposer,
  useMessageComposerHasSendableData,
  useMessageInputContext,
} from "stream-chat-expo";

const UPDATE_ICON = "bullhorn" as const;
const MESSAGE_ICON = "message-circle" as const;

export interface UpdateModeRef {
  isUpdateMode: boolean;
  reset: () => void;
}

interface CustomMessageInputProps {
  updateModeRef?: MutableRefObject<UpdateModeRef | null>;
  showUpdateMode?: boolean;
}

const CustomMessageInput = ({
  updateModeRef,
  showUpdateMode = false,
}: CustomMessageInputProps) => {
  const themeColors = useThemeColors();
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const {
    sendMessage,
    pickAndUploadImageFromNativePicker,
    takeAndUploadImage,
    pickFile,
    AttachmentUploadPreviewList,
  } = useMessageInputContext();
  const hasSendableData = useMessageComposerHasSendableData();
  const composer = useMessageComposer();

  useEffect(() => {
    if (updateModeRef) {
      updateModeRef.current = {
        isUpdateMode,
        reset: () => setIsUpdateMode(false),
      };
    }
  }, [updateModeRef, isUpdateMode]);

  const handlePickImage = useCallback(async () => {
    setShowMenu(false);
    if (isUpdateMode) {
      setIsUpdateMode(false);
    }
    await pickAndUploadImageFromNativePicker();
  }, [pickAndUploadImageFromNativePicker, isUpdateMode]);

  const handleTakePhoto = useCallback(async () => {
    setShowMenu(false);
    if (isUpdateMode) {
      setIsUpdateMode(false);
    }
    await takeAndUploadImage();
  }, [takeAndUploadImage, isUpdateMode]);

  const handlePickFile = useCallback(async () => {
    setShowMenu(false);
    if (isUpdateMode) {
      setIsUpdateMode(false);
    }
    await pickFile();
  }, [pickFile, isUpdateMode]);

  const handleToggleMode = useCallback(() => {
    if (isUpdateMode) {
      setIsUpdateMode(false);
    } else {
      const attachmentIds = composer.attachmentManager.attachments
        .map((a) => a.localMetadata?.id)
        .filter(Boolean) as string[];
      if (attachmentIds.length > 0) {
        composer.attachmentManager.removeAttachments(attachmentIds);
      }
      setIsUpdateMode(true);
    }
    setShowMenu(false);
  }, [composer, isUpdateMode]);

  const handleDismissUpdateMode = useCallback(() => {
    setIsUpdateMode(false);
  }, []);

  const handleToggleMenu = useCallback(() => {
    setShowMenu((prev) => !prev);
  }, []);

  const handleSend = useCallback(async () => {
    if (hasSendableData) {
      await sendMessage();
    }
  }, [sendMessage, hasSendableData]);

  return (
    <View
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
    >
      <View style={styles.attachmentPreviewWrapper}>
        <AttachmentUploadPreviewList />
      </View>

      {showUpdateMode && isUpdateMode && (
        <View
          style={[
            styles.updateIndicator,
            { backgroundColor: themeColors.green.dark },
          ]}
        >
          <View style={styles.updateIndicatorContent}>
            <MaterialCommunityIcons
              name={UPDATE_ICON}
              size={16}
              color={themeColors.white}
            />
            <Text
              style={[styles.updateIndicatorText, { color: themeColors.white }]}
            >
              Posting as Update
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleDismissUpdateMode}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="x" size={20} color={themeColors.white} />
          </TouchableOpacity>
        </View>
      )}

      {showMenu && (
        <Pressable
          style={styles.menuBackdrop}
          onPress={() => setShowMenu(false)}
        />
      )}

      <View style={styles.inputRow}>
        <TouchableOpacity
          style={styles.plusButton}
          onPress={handleToggleMenu}
          activeOpacity={0.7}
        >
          <Feather name="plus" size={26} color={themeColors.ui.textSecondary} />
        </TouchableOpacity>

        {showMenu && (
          <View
            style={[
              styles.menuDropdown,
              {
                backgroundColor: themeColors.ui.card,
                shadowColor: themeColors.ui.text,
                borderColor: themeColors.ui.border,
              },
            ]}
          >
            {showUpdateMode && (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleToggleMode}
              >
                <View
                  style={[
                    styles.menuIconWrapper,
                    {
                      backgroundColor: isUpdateMode
                        ? themeColors.blue.lightest
                        : themeColors.green.lightest,
                    },
                  ]}
                >
                  {isUpdateMode ? (
                    <Feather
                      name={MESSAGE_ICON}
                      size={18}
                      color={themeColors.blue.medium}
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name={UPDATE_ICON}
                      size={18}
                      color={themeColors.green.dark}
                    />
                  )}
                </View>
                <View style={styles.menuTextWrapper}>
                  <Text
                    style={[
                      styles.menuItemTitle,
                      {
                        color: isUpdateMode
                          ? themeColors.blue.medium
                          : themeColors.green.dark,
                      },
                    ]}
                  >
                    {isUpdateMode ? "Post Message" : "Post Update"}
                  </Text>
                  <Text
                    style={[
                      styles.menuItemSubtitle,
                      { color: themeColors.ui.textSecondary },
                    ]}
                  >
                    {isUpdateMode
                      ? "Send a regular message"
                      : "Key info for everyone"}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.menuItem} onPress={handlePickImage}>
              <View
                style={[
                  styles.menuIconWrapper,
                  { backgroundColor: themeColors.ui.separator },
                ]}
              >
                <Feather
                  name="image"
                  size={18}
                  color={themeColors.ui.textSecondary}
                />
              </View>
              <View style={styles.menuTextWrapper}>
                <Text
                  style={[styles.menuItemTitle, { color: themeColors.ui.text }]}
                >
                  Add Photo
                </Text>
                <Text
                  style={[
                    styles.menuItemSubtitle,
                    { color: themeColors.ui.textSecondary },
                  ]}
                >
                  Share an image
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handleTakePhoto}>
              <View
                style={[
                  styles.menuIconWrapper,
                  { backgroundColor: themeColors.ui.separator },
                ]}
              >
                <Feather
                  name="camera"
                  size={18}
                  color={themeColors.ui.textSecondary}
                />
              </View>
              <View style={styles.menuTextWrapper}>
                <Text
                  style={[styles.menuItemTitle, { color: themeColors.ui.text }]}
                >
                  Take Photo
                </Text>
                <Text
                  style={[
                    styles.menuItemSubtitle,
                    { color: themeColors.ui.textSecondary },
                  ]}
                >
                  Use camera
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handlePickFile}>
              <View
                style={[
                  styles.menuIconWrapper,
                  { backgroundColor: themeColors.ui.separator },
                ]}
              >
                <Feather
                  name="paperclip"
                  size={18}
                  color={themeColors.ui.textSecondary}
                />
              </View>
              <View style={styles.menuTextWrapper}>
                <Text
                  style={[styles.menuItemTitle, { color: themeColors.ui.text }]}
                >
                  Attach File
                </Text>
                <Text
                  style={[
                    styles.menuItemSubtitle,
                    { color: themeColors.ui.textSecondary },
                  ]}
                >
                  Share a document
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: themeColors.ui.card,
              borderColor: isUpdateMode
                ? themeColors.green.medium
                : themeColors.ui.border,
            },
            isUpdateMode && styles.inputWrapperUpdate,
          ]}
        >
          <AutoCompleteInput />
        </View>

        <TouchableOpacity
          style={[
            styles.sendButton,
            {
              backgroundColor: !hasSendableData
                ? themeColors.ui.separator
                : isUpdateMode
                  ? themeColors.green.dark
                  : themeColors.blue.medium,
            },
          ]}
          onPress={handleSend}
          activeOpacity={0.7}
          disabled={!hasSendableData}
        >
          <MaterialCommunityIcons
            name="send"
            size={18}
            color={!hasSendableData ? themeColors.ui.textSecondary : "#FFFFFF"}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  attachmentPreviewWrapper: {
    marginTop: -6,
  },
  updateIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 2,
  },
  updateIndicatorContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  updateIndicatorText: {
    fontSize: 13,
    fontWeight: "600",
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    top: -1000,
    zIndex: 99,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  plusButton: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  menuDropdown: {
    position: "absolute",
    bottom: 44,
    left: 8,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    paddingVertical: 6,
    minWidth: 210,
    zIndex: 100,
    borderWidth: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
  },
  menuIconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  menuTextWrapper: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  menuItemSubtitle: {
    marginTop: 2,
    fontSize: 12,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 22,
    marginLeft: 4,
    marginRight: 6,
    minHeight: 36,
    maxHeight: 120,
  },
  inputWrapperUpdate: {
    borderWidth: 2,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
});

export default CustomMessageInput;
