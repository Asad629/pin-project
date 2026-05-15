import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useActionSheet } from "@expo/react-native-action-sheet";
import type { Media } from "@pin/contracts/entities";
import { useMediaManager } from "hooks/shared";
import useUserSearch from "hooks/users/useUserSearch";
import { Spinner } from "shared/components";
import PrimaryButton from "shared/components/buttons/PrimaryButton";
import { MentionInput } from "shared/components/forms";
import MediaGallery from "shared/components/Images/MediaGallery";
import MediaMenu from "shared/components/Menus/MediaMenu";
import UserAvatar from "shared/components/people/UserAvatar";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserProfile } from "src/stores";

const CHAR_LIMIT = 500;
const MAX_IMAGES = 3;

interface InlineNoteComposerProps {
  onCreateNote: (data: {
    userId: string;
    content: string;
    mediaIds?: string[];
    mentionedUserIds?: string[];
  }) => Promise<unknown>;
}

const InlineNoteComposer = ({ onCreateNote }: InlineNoteComposerProps) => {
  const Colors = useThemeColors();
  const userProfile = useUserProfile();
  const insets = useSafeAreaInsets();
  const { showActionSheetWithOptions } = useActionSheet();
  const [uploadedMedia, setUploadedMedia] = useState<Media[]>([]);

  const mediaManager = useMediaManager({
    existingMedia: uploadedMedia,
    maxFiles: MAX_IMAGES,
    onUploadComplete: (newMedia) => {
      setUploadedMedia((prev) => [...newMedia, ...prev]);
    },
    onRemove: (removedMedia) => {
      setUploadedMedia((prev) =>
        prev.filter((m) => m.url !== removedMedia.url),
      );
    },
  });

  const [noteText, setNoteText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [mentionedUserIds, setMentionedUserIds] = useState<string[]>([]);
  const [mentionKeyword, setMentionKeyword] = useState<string | null>(null);
  const [shouldShowMentions, setShouldShowMentions] = useState(false);
  const mentionOnSelectRef = useRef<
    ((item: { id: string; name: string }) => void) | null
  >(null);
  const textInputRef = useRef<TextInput>(null);

  const isCharLimitExceeded = noteText.length > CHAR_LIMIT;
  const canSubmit =
    noteText.trim().length > 0 &&
    !isSubmitting &&
    !isCharLimitExceeded &&
    !mediaManager.isUploading;

  const { data: users = [], isLoading } = useUserSearch(mentionKeyword);

  useEffect(() => {
    if (mentionKeyword) {
      setShouldShowMentions(true);
    } else {
      setShouldShowMentions(false);
    }
  }, [mentionKeyword]);

  const handleMentionTrigger = useCallback(
    (
      keyword: string | null,
      onSelect: ((item: { id: string; name: string }) => void) | null,
    ) => {
      setMentionKeyword(keyword);
      mentionOnSelectRef.current = onSelect;
    },
    [],
  );

  const handleRemoveMedia = (media: Media) => {
    const options = ["Delete", "Cancel"];
    const destructiveButtonIndex = 0;
    const cancelButtonIndex = 1;

    showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex,
        destructiveButtonIndex,
        title: "Photo Options",
      },
      async (buttonIndex) => {
        if (buttonIndex === 0) {
          mediaManager.remove(media);
        }
      },
    );
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    try {
      const uniqueMentionedIds =
        mentionedUserIds.length > 0
          ? [...new Set(mentionedUserIds)]
          : undefined;

      const mediaIds = uploadedMedia
        .map((m) => m.id)
        .filter(Boolean) as string[];

      await onCreateNote({
        userId: userProfile.id,
        content: noteText,
        mediaIds,
        mentionedUserIds: uniqueMentionedIds,
      });

      setNoteText("");
      setMentionedUserIds([]);
      setUploadedMedia([]);
      textInputRef.current?.blur();
      setIsFocused(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setNoteText("");
    setMentionedUserIds([]);
    setUploadedMedia([]);
    textInputRef.current?.blur();
    setIsFocused(false);
  };

  const renderUser = ({ item: user }: { item: any }) => (
    <Pressable
      style={[styles.mentionItem, { backgroundColor: Colors.ui.separator }]}
      onPress={() =>
        mentionOnSelectRef.current!({ id: user.id, name: getFullName(user) })
      }
    >
      <UserAvatar user={user} size={28} textStyle={{ fontSize: 12 }} />
      <Text
        style={[styles.mentionUsername, { color: Colors.ui.text }]}
        numberOfLines={1}
      >
        {getFullName(user)}
      </Text>
    </Pressable>
  );

  const renderMentionEmptyComponent = () => {
    if (isLoading) {
      return (
        <View style={styles.mentionLoadingContainer}>
          <Spinner size="small" color={Colors.ui.textSecondary} />
        </View>
      );
    }

    return (
      <View style={styles.mentionNoResultsContainer}>
        <Text
          style={[
            styles.mentionNoResultsText,
            { color: Colors.ui.textSecondary },
          ]}
        >
          No results found
        </Text>
      </View>
    );
  };

  return (
    <KeyboardStickyView>
      <View
        style={[
          styles.container,
          {
            paddingBottom: isFocused ? 16 : Math.max(insets.bottom, 16),
            backgroundColor: Colors.ui.card,
            borderColor: Colors.ui.border,
          },
        ]}
      >
        <MentionInput
          value={noteText}
          onChangeText={setNoteText}
          onMentionsChange={setMentionedUserIds}
          placeholder="Add a note..."
          style={[
            styles.textInput,
            { backgroundColor: Colors.ui.separator, color: Colors.ui.text },
          ]}
          inputRef={textInputRef}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onMentionTrigger={handleMentionTrigger}
        />

        <MediaGallery
          mediaItems={mediaManager.mediaItems}
          onRemove={handleRemoveMedia}
          thumbnailSize={60}
          gap={12}
          style={{ marginTop: 12 }}
        />

        {isFocused && (
          <>
            {shouldShowMentions && mentionOnSelectRef.current ? (
              <View style={styles.mentionActionBar}>
                <FlatList
                  bounces={false}
                  data={users}
                  renderItem={renderUser}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mentionScrollContent}
                  keyboardShouldPersistTaps="always"
                  ListEmptyComponent={
                    users.length === 0 ? renderMentionEmptyComponent : null
                  }
                />
              </View>
            ) : (
              <View style={styles.actionBar}>
                <TouchableOpacity onPress={handleCancel}>
                  <Text
                    style={[
                      styles.cancelButtonText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>

                <View style={styles.rightSection}>
                  <Text
                    style={[
                      styles.charCounter,
                      { color: Colors.ui.textSecondary },
                      isCharLimitExceeded && { color: Colors.red.medium },
                    ]}
                  >
                    {noteText.length}/{CHAR_LIMIT}
                  </Text>
                  <MediaMenu
                    onPickMedia={mediaManager.addFromGallery}
                    onTakeMedia={mediaManager.addFromCamera}
                    showVideoOptions={false}
                    disabled={
                      mediaManager.isUploading ||
                      mediaManager.mediaItems.length >= MAX_IMAGES
                    }
                    trigger={
                      <TouchableOpacity
                        style={[
                          styles.attachButton,
                          { backgroundColor: Colors.ui.separator },
                        ]}
                        disabled={
                          mediaManager.isUploading ||
                          mediaManager.mediaItems.length >= MAX_IMAGES
                        }
                      >
                        <Feather
                          name="plus"
                          size={20}
                          color={
                            mediaManager.isUploading ||
                            mediaManager.mediaItems.length >= MAX_IMAGES
                              ? Colors.ui.textMuted
                              : Colors.ui.text
                          }
                        />
                      </TouchableOpacity>
                    }
                  />
                  <PrimaryButton
                    onButtonPress={handleSubmit}
                    buttonText="Send"
                    icon={
                      <Feather
                        name="send"
                        size={16}
                        color={canSubmit ? "#FFFFFF" : Colors.ui.textSecondary}
                      />
                    }
                    isLoading={isSubmitting}
                    disabled={!canSubmit}
                    disabledColor={Colors.ui.separator}
                    style={styles.sendButton}
                    textStyle={
                      canSubmit
                        ? styles.sendButtonText
                        : {
                            ...styles.sendButtonTextDisabled,
                            color: Colors.ui.textSecondary,
                          }
                    }
                  />
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </KeyboardStickyView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 23,
  },
  textInput: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    maxHeight: 120,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  charCounter: {
    fontSize: 12,
    fontWeight: "500",
  },
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    height: 40,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  sendButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    width: 90,
    minHeight: 34,
  },
  sendButtonText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  sendButtonTextDisabled: {
    fontSize: 16,
  },
  mentionActionBar: {
    marginTop: 12,
    height: 40,
    justifyContent: "center",
  },
  mentionScrollContent: {
    alignItems: "center",
    gap: 12,
  },
  mentionItem: {
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
  },
  mentionUsername: {
    fontSize: 12,
    fontWeight: "500",
  },
  mentionLoadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  mentionNoResultsContainer: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  mentionNoResultsText: {
    fontSize: 14,
    fontStyle: "italic",
  },
  attachButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
});

export default InlineNoteComposer;
