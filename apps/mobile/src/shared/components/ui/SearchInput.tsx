import { Feather } from "@expo/vector-icons";
import { forwardRef } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ReturnKeyTypeOptions,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SearchInputProps {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  returnKeyType?: ReturnKeyTypeOptions;
  onClear?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const SearchInput = forwardRef<TextInput, SearchInputProps>(
  (
    {
      value,
      onChangeText,
      placeholder = "Search...",
      autoFocus = true,
      returnKeyType,
      onClear,
      onPress,
      style,
    },
    ref,
  ) => {
    const Colors = useThemeColors();

    const handleClear = () => {
      onChangeText?.("");
      onClear?.();
    };

    if (onPress) {
      return (
        <Pressable
          style={[
            styles.container,
            { backgroundColor: Colors.ui.separator },
            style,
          ]}
          onPress={onPress}
        >
          <Feather name="search" size={16} color={Colors.ui.textMuted} />
          <Text style={[styles.placeholder, { color: Colors.ui.textMuted }]}>
            {placeholder}
          </Text>
        </Pressable>
      );
    }

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: Colors.ui.separator },
          style,
        ]}
      >
        <Feather name="search" size={16} color={Colors.ui.textMuted} />
        <TextInput
          ref={ref}
          style={[styles.input, { color: Colors.ui.text }]}
          placeholder={placeholder}
          placeholderTextColor={Colors.ui.textMuted}
          value={value}
          onChangeText={onChangeText}
          autoFocus={autoFocus}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType={returnKeyType}
        />
        {(value?.length ?? 0) > 0 && (
          <Pressable
            onPress={handleClear}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="x" size={16} color={Colors.ui.textMuted} />
          </Pressable>
        )}
      </View>
    );
  },
);

SearchInput.displayName = "SearchInput";

export default SearchInput;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 36,
    gap: 6,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  placeholder: {
    flex: 1,
    fontSize: 15,
  },
});
