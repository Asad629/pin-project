import { Zoomable } from "@likashefqet/react-native-image-zoom";
import type { Media } from "@pin/contracts/entities";
import dayjs from "dayjs";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import PagerView from "react-native-pager-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PDFViewer, UserAvatar } from "shared/components";
import { isDocumentFile, isVideoFile } from "shared/utils/mediaUtils";
import { getFullName } from "shared/utils/name";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const VideoItem = ({ uri, isVisible }: { uri: string; isVisible: boolean }) => {
  const player = useVideoPlayer(uri, (player) => {
    player.loop = false;
    player.muted = false;
  });

  useEffect(() => {
    if (!isVisible) {
      player.pause();
    }
  }, [isVisible, player]);

  return (
    <VideoView
      style={styles.video}
      player={player}
      fullscreenOptions={{ enable: true }}
      allowsPictureInPicture
    />
  );
};

export default function MediaViewerModal() {
  const insets = useSafeAreaInsets();
  const { id, mediaItems } = useLocalSearchParams();

  const media: Media[] = mediaItems ? JSON.parse(mediaItems as string) : [];
  const initialIndex = media.findIndex((item) => item.id === id);

  const [currentIndex, setCurrentIndex] = useState(
    initialIndex >= 0 ? initialIndex : 0,
  );
  const [overlayVisible, setOverlayVisible] = useState(true);
  const pagerRef = useRef<PagerView>(null);

  const toggleOverlay = () => {
    setOverlayVisible(!overlayVisible);
  };

  if (media.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Media not found</Text>
      </View>
    );
  }

  const currentMedia = media[currentIndex];

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pagerView}
        initialPage={initialIndex >= 0 ? initialIndex : 0}
        onPageSelected={(e) => setCurrentIndex(e.nativeEvent.position)}
      >
        {media.map((mediaItem, index) => {
          const isVideo = isVideoFile(mediaItem.url);
          const isPDF = isDocumentFile(mediaItem.url);

          return (
            <View key={mediaItem.id || index} style={styles.page}>
              <Pressable style={styles.imageContainer} onPress={toggleOverlay}>
                {isVideo ? (
                  <VideoItem
                    uri={mediaItem.url}
                    isVisible={index === currentIndex}
                  />
                ) : isPDF ? (
                  <PDFViewer uri={mediaItem.url} />
                ) : (
                  <Zoomable
                    minScale={1}
                    maxScale={3}
                    doubleTapScale={2}
                    isSingleTapEnabled
                    isDoubleTapEnabled
                    isPanEnabled
                    isPinchEnabled
                    style={styles.zoomableContainer}
                  >
                    <Image
                      source={{ uri: mediaItem.url }}
                      style={styles.image}
                      contentFit="contain"
                      transition={200}
                    />
                  </Zoomable>
                )}
              </Pressable>
            </View>
          );
        })}
      </PagerView>

      {overlayVisible && (
        <View style={[styles.bottomOverlay, { paddingBottom: insets.bottom }]}>
          <View style={styles.metadataContainer}>
            {currentMedia?.uploadedBy && (
              <View style={styles.metadataRow}>
                <UserAvatar user={currentMedia.uploadedBy} />
                <View style={styles.metadataTextColumn}>
                  <Text style={styles.metadataText}>
                    Uploaded by {getFullName(currentMedia.uploadedBy)}
                  </Text>
                  <Text style={styles.metadataSubText}>
                    {dayjs(currentMedia.uploadedAt).format(
                      "MMM DD, YYYY [at] h:mm A",
                    )}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {media.length > 1 && (
            <View style={styles.dotsContainer}>
              {media.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentIndex && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  pagerView: {
    flex: 1,
  },
  page: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageContainer: {
    flex: 1,
    width: screenWidth,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: screenWidth,
    height: screenHeight,
    maxWidth: screenWidth,
    maxHeight: screenHeight,
  },
  video: {
    width: screenWidth,
    height: screenHeight * 0.8,
  },
  zoomableContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  topContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  closeButton: {
    padding: 8,
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  metadataContainer: {
    marginBottom: 16,
  },
  metadataRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  metadataTextColumn: {
    flex: 1,
    flexDirection: "column",
  },
  metadataText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
  },
  metadataSubText: {
    color: "white",
    fontSize: 12,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  activeDot: {
    backgroundColor: "white",
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
  },
});
