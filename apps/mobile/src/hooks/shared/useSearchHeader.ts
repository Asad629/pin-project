import { useNavigation, useRouter } from "expo-router";
import type { ReactNode } from "react";
import React, { useLayoutEffect } from "react";
import { Platform } from "react-native";
import HeaderWithSearch from "shared/components/navigation/HeaderWithSearch";

interface UseSearchHeaderConfig {
  placeholder: string;
  title: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  headerRight?: () => ReactNode;
}

export default function useSearchHeader({
  placeholder,
  title,
  searchQuery,
  setSearchQuery,
  headerRight,
}: UseSearchHeaderConfig) {
  const navigation = useNavigation();
  const router = useRouter();

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        ...(headerRight && { headerRight }),
        headerSearchBarOptions: {
          placeholder,
          onChangeText: (event: any) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => router.back(),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () =>
          React.createElement(HeaderWithSearch, {
            title,
            searchPlaceholder: placeholder,
            searchQuery,
            onSearchChange: setSearchQuery,
          }),
        ...(headerRight && { headerRight }),
        headerTitle: () => null,
        headerStyle: { height: 100 },
      });
    }
  }, [
    navigation,
    searchQuery,
    router,
    placeholder,
    title,
    setSearchQuery,
    headerRight,
  ]);
}
