import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface PinGroupFormProps {
  title: string;
  description: string;
  onTitleChange: (text: string) => void;
  onDescriptionChange: (text: string) => void;
  headerComponent?: React.ReactNode;
}

export default function PinGroupForm({
  title,
  description,
  onTitleChange,
  onDescriptionChange,
  headerComponent,
}: PinGroupFormProps) {
  const Colors = useThemeColors();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        {headerComponent}

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
            Title
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: Colors.ui.card,
                color: Colors.ui.text,
                borderColor: Colors.ui.border,
              },
            ]}
            placeholder="Enter group title"
            placeholderTextColor={Colors.ui.textSecondary}
            value={title}
            onChangeText={onTitleChange}
            autoFocus={!headerComponent}
            maxLength={100}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
            Description (optional)
          </Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: Colors.ui.card,
                color: Colors.ui.text,
                borderColor: Colors.ui.border,
              },
            ]}
            placeholder="Add a description for this group"
            placeholderTextColor={Colors.ui.textSecondary}
            value={description}
            onChangeText={onDescriptionChange}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 14,
  },
});
