import type { Department, User } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { AssigneeSelector, HeaderWithSearch, Spinner } from "shared/components";
import { toast } from "sonner-native";
import useIncidentDetails from "src/hooks/incidents/useIncidentDetails";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function SelectAssigneeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { incident, updateIncident } = useIncidentDetails(id);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerSearchBarOptions: {
          placeholder: "Search by name",
          onChangeText: (event: { nativeEvent: { text: string } }) => {
            setSearchQuery(event.nativeEvent.text);
          },
          onCancelButtonPress: () => setSearchQuery(""),
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Assignee"
            searchPlaceholder="Search by name"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: { height: 100 },
      });
    }
  }, [navigation, searchQuery]);

  const handlePress = async (selected: User | Department) => {
    const isUser = "firstName" in selected;
    if (!isUser) return;

    if (selected.id === incident?.assigneeId) {
      router.back();
      return;
    }

    setIsLoading(true);
    try {
      await updateIncident({
        incidentId: id,
        data: { assigneeId: selected.id },
      });
      router.back();
    } catch {
      toast.error("Failed to update assignee");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.content, { backgroundColor: Colors.ui.background }]}>
      {isLoading && <Spinner overlay overlayOpacity={1} />}
      <AssigneeSelector
        onPress={handlePress}
        activeAssignee={incident?.assigneeId ?? undefined}
        searchQuery={searchQuery}
        usersOnly
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
