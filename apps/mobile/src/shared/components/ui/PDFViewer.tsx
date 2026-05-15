import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// iOS standard navigation bar height (part of iOS design guidelines)
const NAVIGATION_BAR_HEIGHT = 42;

interface PDFViewerProps {
  uri: string;
}

/**
 * PDFViewer component using WebView with Google Docs viewer
 *
 * This replaces react-native-pdf to:
 * - Solve 16KB page size compatibility issues on Android 15+
 * - Reduce native dependencies
 *
 * The Google Docs viewer provides a reliable PDF viewing experience
 * with zoom, scroll, and navigation capabilities.
 */
const PDFViewer = ({ uri }: PDFViewerProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const insets = useSafeAreaInsets();

  // Set status bar to light content (white icons) for dark background
  useEffect(() => {
    StatusBar.setBarStyle("light-content", true);

    return () => {
      // Restore to default dark content when component unmounts
      StatusBar.setBarStyle("dark-content", true);
    };
  }, []);

  // Encode the URI for Google Docs viewer
  const encodedUri = encodeURIComponent(uri);
  const googleDocsViewerUrl = `https://docs.google.com/gview?embedded=true&url=${encodedUri}`;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + NAVIGATION_BAR_HEIGHT,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <WebView
        source={{ uri: googleDocsViewerUrl }}
        style={styles.webview}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setError(true);
        }}
        startInLoadingState={true}
        scalesPageToFit={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        // Enable zoom controls
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
      />

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Loading PDF...</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load PDF</Text>
          <Text style={styles.errorSubtext}>
            Please check your internet connection
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  webview: {
    flex: 1,
    width: screenWidth,
    height: screenHeight,
  },
  loadingContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },
  errorText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#d32f2f",
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: "#666",
  },
});

export default PDFViewer;
