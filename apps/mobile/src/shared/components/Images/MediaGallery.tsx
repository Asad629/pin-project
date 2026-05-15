import type { Media } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import { FlatList, View, ViewStyle } from "react-native";
import MediaThumbnail from "./MediaThumbnail";

interface MediaGalleryProps {
  mediaItems: Media[];
  onRemove?: (media: Media) => void;
  onImagePress?: (item: Media, index: number) => void;
  style?: ViewStyle;
  readOnly?: boolean;
  thumbnailSize?: number;
  gap?: number;
  noScroll?: boolean;
}

const MediaGallery = ({
  mediaItems,
  onRemove,
  onImagePress,
  style,
  readOnly = false,
  thumbnailSize = 100,
  gap = 12,
  noScroll = false,
}: MediaGalleryProps) => {
  if (mediaItems.length === 0) return null;

  const router = useRouter();

  const handleImagePress = useCallback(
    (item: Media, index: number) => {
      if (onImagePress) {
        onImagePress(item, index);
      } else {
        router.push({
          pathname: "/(protected)/media-viewer/[id]",
          params: {
            id: item.id,
            mediaItems: JSON.stringify(mediaItems),
          },
        });
      }
    },
    [onImagePress, router, mediaItems],
  );

  const renderThumbnail = useCallback(
    (item: Media, index: number) => (
      <MediaThumbnail
        key={item.id || item.url}
        item={item}
        index={index}
        thumbnailSize={thumbnailSize}
        readOnly={readOnly}
        onPress={handleImagePress}
        onRemove={onRemove}
      />
    ),
    [thumbnailSize, readOnly, handleImagePress, onRemove],
  );

  const keyExtractor = useCallback(
    (item: Media, index: number) => `media-${item.id || item.url || index}`,
    [],
  );

  const ItemSeparator = useCallback(
    () => <View style={{ width: gap }} />,
    [gap],
  );

  return (
    <FlatList
      data={mediaItems}
      renderItem={({ item, index }) => renderThumbnail(item, index)}
      keyExtractor={keyExtractor}
      horizontal
      style={style}
      showsHorizontalScrollIndicator={true}
      decelerationRate="fast"
      ItemSeparatorComponent={ItemSeparator}
      scrollEnabled={!noScroll}
    />
  );
};

export default MediaGallery;
