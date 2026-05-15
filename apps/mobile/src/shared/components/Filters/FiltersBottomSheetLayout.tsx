import React, { ReactNode } from "react";
import { ScrollView, StyleSheet, View, ViewStyle } from "react-native";
import { NativeSheetModal } from "shared/components/ui";
import { useThemeColors } from "src/hooks/useThemeColors";
import BottomSheetHeader from "./bottomSheetHeader";

interface FiltersBottomSheetLayoutProps {
  isVisible: boolean;
  onDismiss: () => void;
  count: number;
  label: string;
  hasActiveFilters: boolean;
  onClearAll: () => void;
  isLoadingCount?: boolean;
  headerStyle?: ViewStyle | ViewStyle[];
  children: ReactNode;
}

const FiltersBottomSheetLayout = ({
  isVisible,
  onDismiss,
  count,
  label,
  hasActiveFilters,
  onClearAll,
  isLoadingCount = false,
  headerStyle,
  children,
}: FiltersBottomSheetLayoutProps) => {
  const Colors = useThemeColors();

  return (
    <NativeSheetModal visible={isVisible} onClose={onDismiss}>
      <BottomSheetHeader
        count={count}
        label={label}
        filters={{
          hasActive: hasActiveFilters,
          clearAll: onClearAll,
        }}
        isLoading={isLoadingCount}
        style={[
          styles.headerContainer,
          { backgroundColor: Colors.ui.card },
          headerStyle as ViewStyle,
        ]}
      />
      <ScrollView
        style={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View>{children}</View>
      </ScrollView>
    </NativeSheetModal>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  contentContainer: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
});

export default FiltersBottomSheetLayout;
