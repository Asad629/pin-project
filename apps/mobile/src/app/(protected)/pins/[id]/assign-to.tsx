import type { Department, User } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { usePinDetails } from "hooks";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { AssigneeSelector, HeaderWithSearch, Spinner } from "shared/components";
import MultiDeptUserSelection from "shared/components/Departments/MultiDeptUserSelection";
import type { UpdateScope } from "shared/components/modals";
import {
  RecurringScopeModal,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import HeaderLeft from "shared/components/navigation/HeaderLeft";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserProfile } from "src/stores";

function AssignToScreen() {
  const Colors = useThemeColors();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const userProfile = useUserProfile();
  const { pin: pinDetails, reassign } = usePinDetails(
    pinId,
    {},
    userProfile.id,
  );

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [selectedMultiDeptUser, setSelectedMultiDeptManager] =
    useState<User | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<{
    assigneeId: string | null;
    departmentId: string;
  } | null>(null);
  const allowNavigationRef = useRef(false);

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
          onChangeText: (event) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => {
            setSearchQuery("");
          },
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Assign To"
            searchPlaceholder="Search by name"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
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

  const isChildRecurringPin = !!pinDetails?.recurrenceId;

  const performUpdate = async (
    updateData: { assigneeId: string | null; departmentId: string },
    scope?: UpdateScope,
  ) => {
    setIsLoading(true);

    try {
      await reassign({
        pinId,
        assigneeId: updateData.assigneeId,
        departmentId: updateData.departmentId,
        ...(scope && { updateScope: scope }),
      });

      navigation.goBack();
    } catch (error) {
      console.error(error, "Error in performUpdate");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePress = async (selected: User | Department): Promise<void> => {
    const isDepartment = !("firstName" in selected);
    const user = selected as User;
    const department = selected as Department;

    const isMultiDepartmentUser =
      !isDepartment && user?.departments?.length > 1;

    if (isMultiDepartmentUser) {
      setSelectedMultiDeptManager(user);
      return;
    }

    if (selected.id === pinDetails?.assigneeId) {
      navigation.goBack();
      return;
    }

    let departmentId: string;
    if (isDepartment) {
      departmentId = department.id;
    } else {
      departmentId = user.departments?.[0]?.id || "";
    }

    const updateData = {
      assigneeId: isDepartment ? null : selected.id,
      departmentId,
    };

    if (isChildRecurringPin) {
      setPendingUpdate(updateData);
      setShowRecurringModal(true);
    } else {
      allowNavigationRef.current = true;
      await performUpdate(updateData);
    }
  };

  const handleMultiDeptSelect = async (
    department: Department,
  ): Promise<void> => {
    if (!selectedMultiDeptUser) return;

    const updateData = {
      assigneeId: selectedMultiDeptUser.id,
      departmentId: department.id,
    };

    if (isChildRecurringPin) {
      setPendingUpdate(updateData);
      setShowRecurringModal(true);
    } else {
      allowNavigationRef.current = true;
      await performUpdate(updateData);
    }
  };

  const handleRecurringModalConfirm = async (scope: UpdateScope) => {
    setShowRecurringModal(false);
    if (pendingUpdate) {
      allowNavigationRef.current = true;
      await performUpdate(pendingUpdate, scope);
      setPendingUpdate(null);
    }
  };

  const handleRecurringModalCancel = () => {
    setShowRecurringModal(false);
    setPendingUpdate(null);
  };

  return (
    <View style={[styles.content, { backgroundColor: Colors.ui.background }]}>
      {isLoading && <Spinner overlay overlayOpacity={1} />}
      {selectedMultiDeptUser ? (
        <MultiDeptUserSelection
          userId={selectedMultiDeptUser.id}
          userName={getFullName(selectedMultiDeptUser)}
          departments={selectedMultiDeptUser.departments || []}
          currentUserId={userProfile.id}
          onDepartmentSelect={handleMultiDeptSelect}
        />
      ) : (
        <AssigneeSelector
          onPress={handlePress}
          activeAssignee={pinDetails?.assigneeId || pinDetails?.departmentId}
          searchQuery={searchQuery}
        />
      )}

      {isChildRecurringPin && pinDetails?.dueDateTime && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringModalCancel}
          onConfirm={handleRecurringModalConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing assignee"
          contextDescription="Assignee and department assignment will be updated for the selected instances."
          options={getEditScopeOptions(
            formatInstanceDate(pinDetails.dueDateTime),
          )}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default AssignToScreen;
