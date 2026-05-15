import React from "react";
import { FlatList, Pressable, StyleSheet, Text } from "react-native";

const SearchResultList = ({ locations, onPress, flatListStyles }) => {
  const renderItem = ({ item }) => (
    <Pressable style={styles.item} onPress={() => onPress(item)}>
      <Text style={styles.name}>{item.name}</Text>
    </Pressable>
  );

  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      style={[styles.flatList, flatListStyles]}
      data={locations}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
    />
  );
};

export default SearchResultList;

const styles = StyleSheet.create({
  flatList: {
    backgroundColor: "white",
  },

  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  name: {
    fontSize: 16,
  },
});
