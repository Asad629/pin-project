import type { Department, User } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { AssigneeSelector, HeaderWithSearch } from "shared/components";
import {
  useNewIncidentActions,
  useNewIncidentAssigneeId,
} from "src/stores/newIncidentStore";

export default function SelectAssigneeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const actions = useNewIncidentActions();
  const currentAssigneeId = useNewIncidentAssigneeId();
  const [searchQuery, setSearchQuery] = useState("");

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

  const handlePress = (selected: User | Department) => {
    const isUser = "firstName" in selected;
    if (isUser) {
      actions.setAssigneeId(selected.id);
    }
    router.back();
  };

  return (
    <AssigneeSelector
      onPress={handlePress}
      activeAssignee={currentAssigneeId ?? undefined}
      searchQuery={searchQuery}
      usersOnly
    />
  );
}
