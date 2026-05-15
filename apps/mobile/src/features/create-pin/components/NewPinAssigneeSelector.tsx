import type { Department, User } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { AssigneeSelector, HeaderWithSearch } from "shared/components";
import MultiDeptUserSelection from "shared/components/Departments/MultiDeptUserSelection";
import HeaderLeft from "shared/components/navigation/HeaderLeft";
import { getFullName } from "shared/utils/name";
import { mixpanel } from "src/mixpanel";
import { useUserProfile } from "src/stores";
import type { PinAssignee } from "src/stores/newPinStore";
import { useNewPinActions, useNewPinState } from "src/stores/newPinStore";

interface NewPinAssigneeSelectorProps {
  onAssigneeSelected?: (assignee: PinAssignee) => void;
  activeAssigneeId?: string;
}

export default function NewPinAssigneeSelector({
  onAssigneeSelected,
  activeAssigneeId,
}: NewPinAssigneeSelectorProps = {}) {
  const router = useRouter();
  const navigation = useNavigation();
  const { assignee } = useNewPinState();
  const newPinActions = useNewPinActions();

  const resolvedActiveId =
    activeAssigneeId ?? assignee?.user?.id ?? assignee?.department?.id;
  const userProfile = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMultiDeptUser, setSelectedMultiDeptManager] =
    useState<User | null>(null);
  const searchTrackedRef = useRef<boolean>(false);
  const allowNavigationRef = useRef(false);

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (text.length > 0 && !searchTrackedRef.current) {
      mixpanel.track("Pin Assignee Search Used", {
        context: "new_pin",
      });
      searchTrackedRef.current = true;
    }
  };

  useLayoutEffect(() => {
    if (selectedMultiDeptUser) {
      navigation.setOptions({
        headerTitle: "Select Department",
        headerLeft: () => (
          <HeaderLeft onPress={() => setSelectedMultiDeptManager(null)} />
        ),
        headerBackVisible: false,
        headerSearchBarOptions: undefined,
        headerStyle: Platform.OS === "android" ? {} : undefined,
      });
      return;
    }

    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerTitle: "Select Assignee",
        headerLeft: undefined,
        headerBackVisible: true,
        headerSearchBarOptions: {
          placeholder: "Search by name",
          onChangeText: (event) => {
            handleSearchChange(event.nativeEvent.text);
          },
          onCancelButtonPress: () => setSearchQuery(""),
        },
        hideNavigationBar: false,
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Assignee"
            searchPlaceholder="Search by name"
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />
        ),
        headerTitle: () => null,
        headerStyle: {
          height: 100,
        },
      });
    }
  }, [navigation, searchQuery, selectedMultiDeptUser]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e: any) => {
      if (!selectedMultiDeptUser || allowNavigationRef.current) {
        allowNavigationRef.current = false;
        return;
      }

      e.preventDefault();
      setSelectedMultiDeptManager(null);
    });

    return unsubscribe;
  }, [navigation, selectedMultiDeptUser]);

  const trackAssigneeSelected = (assigneeType: "department" | "user") => {
    mixpanel.track("Pin Assignee Selected", {
      assigneeType,
      context: "new_pin",
    });
  };

  const handlePress = (userOrDepartmentSelected: User | Department) => {
    const isDepartment = !("firstName" in userOrDepartmentSelected);
    const user = userOrDepartmentSelected as User;

    const isMultiDepartmentUser =
      !isDepartment && user?.departments?.length > 1;

    if (isMultiDepartmentUser) {
      setSelectedMultiDeptManager(user);
      return;
    }

    const pinAssignee: PinAssignee = isDepartment
      ? {
          department: userOrDepartmentSelected as Department,
          assignedToDepartment: userOrDepartmentSelected as Department,
        }
      : {
          user,
          assignedToDepartment: user.departments?.[0],
        };

    if (onAssigneeSelected) {
      onAssigneeSelected(pinAssignee);
    } else {
      newPinActions.setAssignee(pinAssignee);
      trackAssigneeSelected(isDepartment ? "department" : "user");
    }
    allowNavigationRef.current = true;
    router.back();
  };

  const handleMultiDeptSelect = async (
    department: Department,
  ): Promise<void> => {
    if (!selectedMultiDeptUser) return;

    const pinAssignee: PinAssignee = {
      user: selectedMultiDeptUser,
      assignedToDepartment: department,
    };

    if (onAssigneeSelected) {
      onAssigneeSelected(pinAssignee);
    } else {
      newPinActions.setAssignee(pinAssignee);
      trackAssigneeSelected("user");
    }
    allowNavigationRef.current = true;
    router.back();
  };

  if (selectedMultiDeptUser) {
    return (
      <MultiDeptUserSelection
        userId={selectedMultiDeptUser.id}
        userName={getFullName(selectedMultiDeptUser)}
        departments={selectedMultiDeptUser.departments || []}
        currentUserId={userProfile?.id}
        onDepartmentSelect={handleMultiDeptSelect}
      />
    );
  }

  return (
    <AssigneeSelector
      onPress={handlePress}
      activeAssignee={resolvedActiveId}
      searchQuery={searchQuery}
    />
  );
}
