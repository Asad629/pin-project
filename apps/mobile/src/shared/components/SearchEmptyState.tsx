import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SearchEmptyStateProps {
  hasQuery: boolean;
  searchQuery: string;
  entityName: string;
  searchHint: string;
}

export default function SearchEmptyState({
  hasQuery,
  searchQuery,
  entityName,
  searchHint,
}: SearchEmptyStateProps) {
  const Colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Feather name="search" size={48} color={Colors.ui.textSecondary} />
      {hasQuery ? (
        <>
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            No results found
          </Text>
          <Text style={[styles.subtitle, { color: Colors.ui.textSecondary }]}>
            No {entityName} found for "{searchQuery}"
          </Text>
        </>
      ) : (
        <>
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            Search {entityName.charAt(0).toUpperCase() + entityName.slice(1)}
          </Text>
          <Text style={[styles.subtitle, { color: Colors.ui.textSecondary }]}>
            {searchHint}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
});
