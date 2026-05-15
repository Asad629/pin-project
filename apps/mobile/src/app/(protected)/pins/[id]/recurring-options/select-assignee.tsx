import type { Department, User } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { AssigneeSelector, HeaderWithSearch } from "shared/components";
import MultiDeptUserSelection from "shared/components/Departments/MultiDeptUserSelection";
import { getFullName } from "shared/utils/name";
import { useUserProfile } from "src/stores";
import {
  useCloneSeriesActions,
  useCloneSeriesState,
} from "src/stores/cloneSeriesStore";

const SelectAssigneeScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const state = useCloneSeriesState();
  const actions = useCloneSeriesActions();
  const userProfile = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMultiDeptUser, setSelectedMultiDeptManager] =
    useState<User | null>(null);

  useLayoutEffect(() => {
    if (selectedMultiDeptUser) {
      navigation.setOptions({
        headerTitle: "Select Department",
      });
      return;
    }

    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerTitle: "Select Assignee",
        headerSearchBarOptions: {
          placeholder: "Search users or departments...",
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
            searchPlaceholder="Search users or departments..."
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: { height: 100 },
      });
    }
  }, [navigation, searchQuery, selectedMultiDeptUser]);

  const handlePress = (item: User | Department) => {
    const isDepartment = !("email" in item);

    if (!isDepartment) {
      const user = item as User;
      if (user.departments && user.departments.length > 1) {
        setSelectedMultiDeptManager(user);
        return;
      }

      actions.setAssignee({
        userId: user.id,
        userName: getFullName(user),
        departmentId: user.departments?.[0]?.id,
        departmentName: user.departments?.[0]?.name,
        user,
        department: user.departments?.[0],
      });
    } else {
      const department = item as Department;
      actions.setAssignee({
        departmentId: department.id,
        departmentName: department.name,
        department,
      });
    }

    router.back();
  };

  const handleMultiDeptSelect = async (department: Department) => {
    if (!selectedMultiDeptUser) return;

    actions.setAssignee({
      userId: selectedMultiDeptUser.id,
      userName: getFullName(selectedMultiDeptUser),
      departmentId: department.id,
      departmentName: department.name,
      user: selectedMultiDeptUser,
      department,
    });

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
      activeAssignee={state.assignee?.userId || state.assignee?.departmentId}
      searchQuery={searchQuery}
    />
  );
};

export default SelectAssigneeScreen;
