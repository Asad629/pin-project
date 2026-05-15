import React, { useMemo } from "react";
import { TextInput, TextStyle } from "react-native";
import { TriggersConfig, useMentions } from "react-native-controlled-mentions";
import { useThemeColors } from "src/hooks/useThemeColors";

interface MentionInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onMentionsChange?: (mentionedIds: string[]) => void;
  placeholder?: string;
  style?: TextStyle | TextStyle[];
  inputRef?: React.RefObject<any>;
  onMentionTrigger?: (
    keyword: string | null,
    onSelect: ((item: { id: string; name: string }) => void) | null,
  ) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

const MentionInputComponent = ({
  value,
  onChangeText,
  onMentionsChange,
  placeholder,
  style,
  inputRef,
  onMentionTrigger,
  onFocus,
  onBlur,
}: MentionInputProps) => {
  const colors = useThemeColors();

  const triggersConfig: TriggersConfig<"mention"> = useMemo(
    () => ({
      mention: {
        trigger: "@",
        allowedSpacesCount: 1,
        isInsertSpaceAfterMention: true,
        textStyle: {
          backgroundColor: colors.blue.lightest,
          color: colors.blue.medium,
          fontWeight: "600",
        },
      },
    }),
    [colors],
  );

  const { textInputProps, triggers } = useMentions({
    value,
    onChange: (text) => {
      onChangeText(text);

      if (onMentionsChange) {
        const mentionRegex = /\{@\}\[([^\]]+)\]\(([^)]+)\)/g;
        const mentionedIds = Array.from(
          text.matchAll(mentionRegex),
          (match) => match[2],
        );
        onMentionsChange(mentionedIds);
      }
    },
    triggersConfig,
  });

  React.useEffect(() => {
    if (onMentionTrigger) {
      const keyword = triggers.mention?.keyword || null;
      const onSelect = triggers.mention?.onSelect || null;
      onMentionTrigger(keyword, onSelect);
    }
  }, [triggers.mention?.keyword, onMentionTrigger]);

  return (
    <TextInput
      {...textInputProps}
      ref={inputRef}
      placeholder={placeholder}
      multiline
      style={style}
      placeholderTextColor={colors.gray.medium}
      onFocus={onFocus}
      onBlur={onBlur}
    />
  );
};

export default MentionInputComponent;
