import { Feather } from "@expo/vector-icons";
import React, { Component, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ChatErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

interface ChatErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ChatErrorBoundaryInnerProps extends ChatErrorBoundaryProps {
  themeColors: ReturnType<typeof useThemeColors>;
}

class ChatErrorBoundaryInner extends Component<
  ChatErrorBoundaryInnerProps,
  ChatErrorBoundaryState
> {
  constructor(props: ChatErrorBoundaryInnerProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ChatErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("ChatErrorBoundary caught an error:", error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    const { hasError } = this.state;
    const { children, fallbackTitle, fallbackMessage, themeColors } =
      this.props;

    if (hasError) {
      const themedStyles = createStyles(themeColors);
      return (
        <View
          style={[
            themedStyles.container,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <Feather
            name="alert-circle"
            size={48}
            color={themeColors.red.medium}
          />
          <Text style={[themedStyles.title, { color: themeColors.ui.text }]}>
            {fallbackTitle || "Something went wrong"}
          </Text>
          <Text
            style={[
              themedStyles.message,
              { color: themeColors.ui.textSecondary },
            ]}
          >
            {fallbackMessage ||
              "We encountered an error loading this chat. Please try again."}
          </Text>
          <Pressable
            style={themedStyles.retryButton}
            onPress={this.handleRetry}
          >
            <Text style={themedStyles.retryButtonText}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return children;
  }
}

export default function ChatErrorBoundary(props: ChatErrorBoundaryProps) {
  const themeColors = useThemeColors();
  return <ChatErrorBoundaryInner {...props} themeColors={themeColors} />;
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    title: {
      marginTop: 16,
      fontSize: 18,
      fontWeight: "600",
      textAlign: "center",
    },
    message: {
      marginTop: 8,
      fontSize: 14,
      textAlign: "center",
      lineHeight: 20,
    },
    retryButton: {
      marginTop: 24,
      paddingHorizontal: 24,
      paddingVertical: 12,
      backgroundColor: colors.blue.medium,
      borderRadius: 8,
    },
    retryButtonText: {
      color: "white",
      fontSize: 16,
      fontWeight: "600",
    },
  });
