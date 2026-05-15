import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { deleteAlert, ErrorAlert } from "shared/components/alerts";
import { useUserProfile } from "src/stores";

import type { Note } from "@pin/contracts/entities";
import {
  MediaGallery,
  SwipeableRow,
  TimeStampBadge,
  UserAvatar,
} from "shared/components";
import RichText from "shared/components/text/RichText";
import MeBadge from "shared/components/ui/MeBadge";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";

interface NoteCardProps {
  item: Note;
  index: number;
  onDelete: (noteId: string) => Promise<void>;
  setOpenSwipeableRef: (ref: Swipeable | null, index: number) => void;
}

const NoteCard = ({
  item,
  index,
  onDelete,
  setOpenSwipeableRef,
}: NoteCardProps) => {
  const Colors = useThemeColors();
  const userProfile = useUserProfile();

  const handleDeleteNote = () => {
    deleteAlert("Note", async () => {
      try {
        await onDelete(item.id);
      } catch (error) {
        console.log("error", error);
        ErrorAlert.show("Failed to delete note. Please try again.");
      }
    });
  };

  const canDelete = userProfile?.id === item.userId;
  const isMyNote = userProfile?.id === item.userId;

  return (
    <View style={styles.noteWrapper}>
      <SwipeableRow
        onDelete={canDelete ? handleDeleteNote : undefined}
        onMarkAsRead={undefined}
        onMarkAsUnread={undefined}
        isRead={true}
        canDelete={canDelete}
        canMarkAsRead={false}
        setOpenSwipeableRef={setOpenSwipeableRef}
        index={index}
      >
        <View
          style={[styles.noteContainer, { backgroundColor: Colors.ui.card }]}
        >
          <View style={styles.headerRow}>
            <UserAvatar user={item.user} style={{ marginRight: 8 }} />
            <View style={styles.nameAndTimeContainer}>
              <View style={styles.nameContainer}>
                <Text style={[styles.userName, { color: Colors.ui.text }]}>
                  {getFullName(item.user)}
                </Text>
                {isMyNote && <MeBadge />}
              </View>
              <TimeStampBadge date={item.createdAt} noContainer subtitle />
            </View>
          </View>
          <View style={styles.content}>
            <RichText
              content={item.content}
              textStyle={[styles.noteText, { color: Colors.ui.text }]}
            />
            {item.media && item.media.length > 0 && (
              <View style={styles.imagesContainer}>
                <MediaGallery
                  readOnly
                  mediaItems={item.media || []}
                  thumbnailSize={60}
                  gap={8}
                  noScroll
                />
              </View>
            )}
          </View>
        </View>
      </SwipeableRow>
    </View>
  );
};

const styles = StyleSheet.create({
  noteWrapper: {
    marginBottom: 12,
    marginHorizontal: -16,
  },
  noteContainer: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  nameAndTimeContainer: {
    flex: 1,
    marginLeft: 2,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  content: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: "500",
  },
  noteText: {
    fontSize: 14,
    paddingVertical: 8,
  },
  imagesContainer: {
    marginTop: 12,
  },
});

export default NoteCard;
