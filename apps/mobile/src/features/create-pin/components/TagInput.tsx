import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getSuggestedTags } from "src/services/pins";

interface TagInputProps {
  pinTitle?: string;
  pinDescription?: string;
  tags?: string[];
  setTags: (tags: string[]) => void;
  disabledEditing?: boolean;
  isEditMode?: boolean;
  skipAutoGenerate?: boolean;
}

export default function TagInput({
  pinTitle,
  pinDescription,
  tags,
  setTags,
  disabledEditing,
  isEditMode,
  skipAutoGenerate,
}: TagInputProps) {
  const Colors = useThemeColors();
  const [input, setInput] = useState("");
  const [suggestedTags, setSuggestedTags] = useState([]);
  const [isGeneratingTags, setIsGeneratingTags] = useState(false);
  const [tagsError, setTagsError] = useState(null);
  const inputRef = useRef(null);

  const addTag = (value: string) => {
    const tag = value.trim().replace(/,$/, "");
    if (tag.length > 0 && !tags.includes(tag)) {
      setTags([...tags, tag]);
    }
    setInput("");
  };

  const onSubmitEditing = () => addTag(input);

  const handleKeyPress = ({ nativeEvent }: any) => {
    if (isEditMode) return;
    const key = nativeEvent.key;
    if (key === "Backspace" && input === "" && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const onChangeText = (text) => {
    if (text.trim().endsWith(",")) return addTag(text);
    setInput(text);
  };

  const handleSuggestedTagClick = (tag) => {
    setSuggestedTags(suggestedTags.filter((st) => st !== tag));
    addTag(tag);
  };

  const generateTags = useCallback(async () => {
    try {
      setTagsError(null);
      const suggested = await getSuggestedTags(pinTitle, pinDescription);
      setSuggestedTags(suggested.filter((st) => !tags.includes(st)));
    } catch (err: any) {
      setTagsError(err?.message || "Unknown error while generating tags");
    } finally {
      setIsGeneratingTags(false);
    }
  }, [pinTitle, pinDescription, getSuggestedTags]);

  useEffect(() => {
    if (skipAutoGenerate || !pinTitle || pinTitle.trim().length === 0) {
      setIsGeneratingTags(false);
      return;
    }
    setIsGeneratingTags(true);
    const handler = setTimeout(() => {
      generateTags();
    }, 2000);
    return () => {
      clearTimeout(handler);
    };
  }, [pinTitle, pinDescription, generateTags, skipAutoGenerate]);

  return (
    <View>
      {!disabledEditing && (
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            { color: Colors.ui.text },
            isEditMode && styles.inputEdit,
          ]}
          onChangeText={onChangeText}
          value={input}
          onKeyPress={handleKeyPress}
          onSubmitEditing={onSubmitEditing}
          autoCorrect={false}
          autoCapitalize="none"
          submitBehavior="submit"
          placeholder="Type and press enter to add..."
          placeholderTextColor={Colors.ui.textMuted}
        />
      )}

      {tags.length > 0 && (
        <View style={[styles.tags, isEditMode && styles.tagsEdit]}>
          {tags.map((tag, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.tag,
                {
                  backgroundColor: Colors.ui.separator,
                  borderColor: Colors.ui.border,
                },
              ]}
              onPress={!disabledEditing ? () => removeTag(tag) : undefined}
              activeOpacity={disabledEditing ? 1 : 0.7}
              disabled={disabledEditing}
            >
              <Text style={[styles.tagText, { color: Colors.ui.text }]}>
                {tag}
              </Text>
              {!disabledEditing && (
                <Ionicons
                  name="close"
                  size={12}
                  color={Colors.ui.textSecondary}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {tagsError && (
        <Text style={[styles.errorText, { color: Colors.red.medium }]}>
          Failed to generate suggestions
        </Text>
      )}

      {!isEditMode && (isGeneratingTags || suggestedTags.length > 0) && (
        <View style={styles.suggested}>
          {isGeneratingTags ? (
            <View style={styles.loaderRow}>
              <Spinner size="small" color={Colors.ui.textSecondary} />
              <Text
                style={[styles.loaderText, { color: Colors.ui.textSecondary }]}
              >
                Getting suggestions...
              </Text>
            </View>
          ) : (
            <View style={styles.suggestedChips}>
              {suggestedTags.map((tag) => (
                <TouchableOpacity
                  style={[
                    styles.suggestedChip,
                    { borderColor: Colors.ui.border },
                  ]}
                  key={tag}
                  onPress={() => handleSuggestedTagClick(tag)}
                >
                  <Text
                    style={[
                      styles.suggestedChipText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    + {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 14,
    paddingTop: 0,
  },
  inputEdit: {
    marginTop: 8,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  tagsEdit: {
    marginTop: 8,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingLeft: 10,
    paddingRight: 8,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 6,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
  errorText: {
    fontSize: 12,
    marginTop: 8,
  },
  suggested: {
    marginTop: 12,
  },
  loaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loaderText: {
    fontSize: 12,
  },
  suggestedChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestedChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  suggestedChipText: {
    fontSize: 13,
  },
});
