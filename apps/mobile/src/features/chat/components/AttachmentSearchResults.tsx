import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { memo, useCallback } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { formatChatTimestamp } from "shared/utils/dateUtils";
import { formatFileSize } from "shared/utils/mediaUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import type {
  AttachmentFilterType,
  AttachmentSearchResult,
  SearchResultAttachment,
} from "../types";
import { navigateToChat } from "../utils/navigateToChat";

const SCREEN_WIDTH = Dimensions.get("window").width;
const GRID_GAP = 2;
const NUM_COLUMNS = 3;
const TILE_SIZE = (SCREEN_WIDTH - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

interface AttachmentSearchResultsProps {
  results: AttachmentSearchResult[];
  filterType: AttachmentFilterType;
  isSearching: boolean;
  hasSearched: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
  loadMore: () => void;
  bottomInset: number;
}

interface FlatAttachment {
  attachment: SearchResultAttachment;
  result: AttachmentSearchResult;
}

function flattenForGrid(results: AttachmentSearchResult[]): FlatAttachment[] {
  const items: FlatAttachment[] = [];
  for (const result of results) {
    for (const attachment of result.attachments) {
      items.push({ attachment, result });
    }
  }
  return items;
}

function navigateToMessage(
  router: ReturnType<typeof useRouter>,
  result: AttachmentSearchResult,
) {
  navigateToChat(
    router,
    result.channelId,
    result.channelType,
    result.messageId,
  );
}

const GridTile = memo(function GridTile({
  item,
  isVideo,
  onPress,
}: {
  item: FlatAttachment;
  isVideo: boolean;
  onPress: (result: AttachmentSearchResult) => void;
}) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  const uri =
    item.attachment.thumbUrl ||
    item.attachment.imageUrl ||
    item.attachment.assetUrl;

  return (
    <Pressable onPress={() => onPress(item.result)} style={styles.tile}>
      {uri ? (
        <Image source={{ uri }} style={styles.tileImage} contentFit="cover" />
      ) : (
        <View style={[styles.tileImage, styles.tilePlaceholder]}>
          <Feather
            name={isVideo ? "film" : "image"}
            size={24}
            color={themeColors.gray.medium}
          />
        </View>
      )}
      {isVideo && (
        <View style={styles.playOverlay}>
          <Feather name="play-circle" size={28} color="white" />
        </View>
      )}
    </Pressable>
  );
});

const DocumentRow = memo(function DocumentRow({
  item,
  onPress,
}: {
  item: FlatAttachment;
  onPress: (result: AttachmentSearchResult) => void;
}) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  return (
    <Pressable
      style={[styles.docRow, { backgroundColor: themeColors.ui.card }]}
      onPress={() => onPress(item.result)}
    >
      <View
        style={[
          styles.docIconContainer,
          { backgroundColor: themeColors.iconBg.blue },
        ]}
      >
        <Feather name="file-text" size={22} color={themeColors.blue.medium} />
      </View>
      <View style={styles.docContent}>
        <Text
          style={[styles.docTitle, { color: themeColors.ui.text }]}
          numberOfLines={1}
        >
          {item.attachment.title || "Untitled"}
        </Text>
        <Text
          style={[styles.docMeta, { color: themeColors.ui.textSecondary }]}
          numberOfLines={1}
        >
          {[
            item.attachment.fileSize
              ? formatFileSize(item.attachment.fileSize)
              : null,
            item.result.channelName,
            formatChatTimestamp(item.result.createdAt),
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <Feather
        name="chevron-right"
        size={18}
        color={themeColors.ui.textSecondary}
      />
    </Pressable>
  );
});

const AttachmentSearchResults = memo(function AttachmentSearchResults({
  results,
  filterType,
  isSearching,
  hasSearched,
  isLoadingMore,
  hasNextPage,
  loadMore,
  bottomInset,
}: AttachmentSearchResultsProps) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  const router = useRouter();
  const isGrid = filterType === "photos" || filterType === "videos";
  const flatItems = flattenForGrid(results);

  const handlePress = useCallback(
    (result: AttachmentSearchResult) => navigateToMessage(router, result),
    [router],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isLoadingMore) loadMore();
  }, [hasNextPage, isLoadingMore, loadMore]);

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={themeColors.blue.medium} />
      </View>
    );
  }, [isLoadingMore, themeColors]);

  if (isSearching) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="small" color={themeColors.blue.medium} />
      </View>
    );
  }

  if (hasSearched && flatItems.length === 0) {
    return (
      <View style={styles.centered}>
        <Feather
          name={
            filterType === "photos"
              ? "image"
              : filterType === "videos"
                ? "film"
                : "file-text"
          }
          size={48}
          color={themeColors.ui.textMuted}
        />
        <Text
          style={[styles.emptyText, { color: themeColors.ui.textSecondary }]}
        >
          No {filterType} found
        </Text>
      </View>
    );
  }

  if (isGrid) {
    return (
      <FlatList
        key="grid"
        data={flatItems}
        numColumns={NUM_COLUMNS}
        keyExtractor={(item, index) => `${item.result.messageId}-${index}`}
        renderItem={({ item }) => (
          <GridTile
            item={item}
            isVideo={filterType === "videos"}
            onPress={handlePress}
          />
        )}
        columnWrapperStyle={styles.gridRow}
        ListFooterComponent={renderFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        contentContainerStyle={{ paddingBottom: bottomInset + 60 }}
        keyboardDismissMode="on-drag"
      />
    );
  }

  return (
    <FlatList
      key="list"
      data={flatItems}
      keyExtractor={(item, index) => `${item.result.messageId}-${index}`}
      renderItem={({ item }) => (
        <DocumentRow item={item} onPress={handlePress} />
      )}
      ItemSeparatorComponent={DocSeparator}
      ListFooterComponent={renderFooter}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      contentContainerStyle={{ paddingBottom: bottomInset + 60 }}
      keyboardDismissMode="on-drag"
    />
  );
});

function DocSeparator() {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  return <View style={styles.docSeparator} />;
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    centered: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
      paddingTop: 60,
    },
    emptyText: {
      fontSize: 15,
    },
    loadingFooter: {
      paddingVertical: 24,
      alignItems: "center",
    },
    gridRow: {
      gap: GRID_GAP,
    },
    tile: {
      width: TILE_SIZE,
      height: TILE_SIZE,
      marginBottom: GRID_GAP,
    },
    tileImage: {
      width: "100%",
      height: "100%",
    },
    tilePlaceholder: {
      backgroundColor: colors.gray.divider,
      justifyContent: "center",
      alignItems: "center",
    },
    playOverlay: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.25)",
    },
    docRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    docIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    docContent: {
      flex: 1,
      gap: 2,
    },
    docTitle: {
      fontSize: 15,
      fontWeight: "500",
    },
    docMeta: {
      fontSize: 13,
    },
    docSeparator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.gray.light,
      marginLeft: 68,
    },
  });

export default AttachmentSearchResults;
