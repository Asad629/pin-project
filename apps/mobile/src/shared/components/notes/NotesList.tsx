import React, { useRef, useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";

import type { EntityType } from "hooks/shared";
import { useEntityNotes } from "hooks/shared";
import { Spinner } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import InlineNoteComposer from "./InlineNoteComposer";
import NoteCard from "./NoteCard";

interface NotesListProps {
  entityType: EntityType;
  entityId: string;
  emptyMessage?: string;
}

const NotesList = ({ entityType, entityId, emptyMessage }: NotesListProps) => {
  const Colors = useThemeColors();
  const { notes, isLoading, refetch, deleteNote, createNote } = useEntityNotes(
    entityType,
    entityId,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const openSwipeableRef = useRef<any>(null);
  const swipeableRefs = useRef<any[]>([]);

  const onRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    await deleteNote(noteId);
  };

  const handleScrollBeginDrag = () => {
    if (openSwipeableRef.current) {
      openSwipeableRef.current.close();
    }
  };

  const setOpenSwipeableRef = (ref: any, index: number) => {
    if (openSwipeableRef.current && openSwipeableRef.current !== ref) {
      openSwipeableRef.current.close();
    }
    openSwipeableRef.current = ref;
    swipeableRefs.current[index] = ref;
  };

  const renderNote = ({ item, index }: { item: any; index: number }) => (
    <NoteCard
      item={item}
      index={index}
      onDelete={handleDeleteNote}
      setOpenSwipeableRef={setOpenSwipeableRef}
    />
  );

  if (isLoading) {
    return <Spinner />;
  }

  const defaultEmpty = `No notes yet. Add a note to share details about this ${entityType} with your team.`;

  return (
    <View style={styles.screenContainer}>
      <Animated.FlatList
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
        data={notes}
        renderItem={renderNote}
        keyExtractor={(item) => item.id.toString()}
        style={{ backgroundColor: Colors.ui.background }}
        contentContainerStyle={styles.container}
        onScrollBeginDrag={handleScrollBeginDrag}
        itemLayoutAnimation={LinearTransition}
        ListEmptyComponent={
          <View style={styles.emptyStateContainer}>
            <Text
              style={[
                styles.emptyStateText,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {emptyMessage || defaultEmpty}
            </Text>
          </View>
        }
      />
      <InlineNoteComposer onCreateNote={createNote} />
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  container: {
    padding: 16,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 14,
    textAlign: "center",
  },
});

export default NotesList;
