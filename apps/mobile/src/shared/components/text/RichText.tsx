import * as Linking from "expo-linking";
import React, { useMemo } from "react";
import { StyleSheet, Text } from "react-native";
import {
  isTriggerConfig,
  parseValue,
  Part,
} from "react-native-controlled-mentions";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface RichTextProps {
  content: string;
  textStyle?: any;
  mentionStyle?: any;
  disableLinks?: boolean;
}

const urlRegex = /(https?:\/\/[^\s]+)/g;

const RichText = ({
  content,
  textStyle = {},
  mentionStyle,
  disableLinks = false,
}: RichTextProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const mentionConfig = useMemo(
    () => [
      {
        trigger: "@" as const,
        textStyle: {
          color: colors.blue.medium,
          fontWeight: "600" as const,
        },
      },
    ],
    [colors.blue.medium],
  );

  const resolvedMentionStyle = mentionStyle ?? dynamicStyles.mentionText;

  const renderTextWithLinks = (text: string) => {
    const parts = text.split(urlRegex);

    return parts.map((part, index) => {
      if (urlRegex.test(part)) {
        return (
          <Text
            key={index}
            style={[dynamicStyles.linkText]}
            onPress={disableLinks ? undefined : () => Linking.openURL(part)}
          >
            {part}
          </Text>
        );
      }
      return part;
    });
  };

  const renderPart = (part: Part, index: number) => {
    if (!part.config) {
      return renderTextWithLinks(part.text);
    }

    if (isTriggerConfig(part.config) && part.data) {
      return (
        <Text
          key={`${index}-${part.data.trigger}`}
          style={resolvedMentionStyle}
        >
          {part.text}
        </Text>
      );
    }

    return renderTextWithLinks(part.text);
  };

  const { parts } = parseValue(content, mentionConfig);

  return <Text style={textStyle}>{parts.map(renderPart)}</Text>;
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    mentionText: {
      color: colors.blue.medium,
      fontWeight: "500",
      backgroundColor: colors.blue.lightest,
    },
    linkText: {
      color: colors.blue.medium,
      textDecorationLine: "underline",
    },
  });

export default RichText;
