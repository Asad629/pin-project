import { Feather, Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useSvg } from "hooks/shared/useFetchSvg";
import React, { useMemo } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SvgXml } from "react-native-svg";
import Divider from "shared/components/ui/Divider";
import Spinner from "shared/components/ui/Spinner";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SelectableItem {
  id: string;
  name: string;
  description?: string | null;
  color?: string;
  icon?: string;
  logo?: string;
}

interface ItemSelectorProps<T extends SelectableItem> {
  data?: T[];
  isLoading: boolean;
  currentItemId?: string;
  onSelectItem: (item: T) => void;
  searchQuery: string;
  showIcons?: boolean;
  onEndReached?: () => void;
  isFetchingNextPage?: boolean;
}

const ItemIcon = ({ item }: { item: SelectableItem }) => {
  const Colors = useThemeColors();
  const svgData = useSvg(item.icon);
  const backgroundColor = item.color || Colors.orange.medium;

  // If item has a logo, show it instead of SVG icon
  if (item.logo) {
    return (
      <View style={styles.logoContainer}>
        <Image
          source={{ uri: item.logo }}
          style={styles.logoImage}
          contentFit="contain"
        />
      </View>
    );
  }

  return (
    <View style={[styles.iconContainer, { backgroundColor }]}>
      {svgData ? (
        <SvgXml xml={svgData} width={16} height={16} />
      ) : (
        <Ionicons name="build-outline" size={16} color="white" />
      )}
    </View>
  );
};

const ItemRow = <T extends SelectableItem>({
  item,
  isSelected,
  showIcons,
  onSelectItem,
}: {
  item: T;
  isSelected: boolean;
  showIcons: boolean;
  onSelectItem: (item: T) => void;
}) => {
  const Colors = useThemeColors();
  const hasIcon = showIcons && (item.icon || item.logo);

  return (
    <TouchableOpacity style={styles.itemRow} onPress={() => onSelectItem(item)}>
      {hasIcon && <ItemIcon item={item} />}
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: Colors.ui.text }]}>
          {item.name}
        </Text>
      </View>
      {isSelected && (
        <Feather name="check" size={24} color={Colors.orange.medium} />
      )}
    </TouchableOpacity>
  );
};

export default function ItemSelector<T extends SelectableItem>({
  data,
  isLoading,
  currentItemId,
  onSelectItem,
  searchQuery,
  showIcons = false,
  onEndReached,
  isFetchingNextPage = false,
}: ItemSelectorProps<T>) {
  const Colors = useThemeColors();
  const filteredItems = useMemo(() => {
    if (!data) return [];
    if (!searchQuery) return data;
    const normalizedQuery = searchQuery.toLowerCase();
    return data.filter((item) => {
      const searchableText = `${item.name} ${item.description ?? ""}`;
      return searchableText.toLowerCase().includes(normalizedQuery);
    });
  }, [data, searchQuery]);

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: Colors.ui.card }}
      data={filteredItems}
      renderItem={({ item }) => (
        <ItemRow
          item={item}
          isSelected={item.id === currentItemId}
          showIcons={showIcons}
          onSelectItem={onSelectItem}
        />
      )}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <Divider />}
      ListFooterComponent={isFetchingNextPage ? <Spinner /> : null}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    gap: 12,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "400",
  },
  logoContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoImage: {
    width: 28,
    height: 28,
    borderRadius: 6,
  },
});
