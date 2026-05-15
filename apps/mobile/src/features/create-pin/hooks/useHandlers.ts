import { useRouter } from "expo-router";
import { useCallback } from "react";
import { mixpanel } from "src/mixpanel";
import type { PinAssignee, RecurrenceSettings } from "src/stores/newPinStore";

interface UseHandlersOptions {
  blurAllInputs: () => void;
  scrollToEnd: () => void;
  setRecurrence: (updates: Partial<RecurrenceSettings>) => void;
  setPrivateFlag: (value: boolean) => void;
  setAssignee: (assignee: PinAssignee) => void;
  currentUser: any;
  openDueDatePicker?: () => void;
}

interface UseHandlersReturn {
  handleNavigateToAssignee: () => void;
  handleNavigateToEquipment: () => void;
  handleNavigateToInventory: () => void;
  handleNavigateToProject: () => void;
  handleNavigateToFollowers: () => void;
  handleNavigateToGroup: () => void;
  handleNavigateToDueDate: () => void;
  handleRecurringToggle: (value: boolean) => void;
  handlePrivateToggle: (value: boolean) => void;
}

/**
 * Hook to manage event handlers for the new pin form.
 *
 * @param options - Configuration object with handler dependencies
 * @param options.blurAllInputs - Function to blur all text inputs
 * @param options.scrollToEnd - Function to scroll to bottom of the form
 * @param options.setRecurrence - Function to update recurrence settings
 * @param options.setPrivateFlag - Function to update private flag
 * @param options.setAssignee - Function to set the pin assignee
 * @param options.currentUser - Currently logged in user
 *
 * @returns Object containing memoized event handler functions
 *
 * @example
 * ```tsx
 * const { handleNavigateToAssignee, handleRecurringToggle } = useHandlers({
 *   blurAllInputs,
 *   scrollToEnd,
 *   setRecurrence,
 *   setPrivateFlag,
 *   setAssignee,
 *   currentUser
 * });
 * ```
 */
export const useHandlers = ({
  blurAllInputs,
  scrollToEnd,
  setRecurrence,
  setPrivateFlag,
  setAssignee,
  currentUser,
  openDueDatePicker,
}: UseHandlersOptions) => {
  const router = useRouter();

  const handleNavigateToAssignee = useCallback(() => {
    blurAllInputs();
    router.push("/(protected)/pins/new/select-assignee");
  }, [blurAllInputs, router]);

  const handleNavigateToEquipment = useCallback(() => {
    blurAllInputs();
    router.push("/(protected)/pins/new/select-equipment");
  }, [blurAllInputs, router]);

  const handleNavigateToInventory = useCallback(() => {
    blurAllInputs();
    router.push("/(protected)/pins/new/select-inventory");
  }, [blurAllInputs, router]);

  const handleNavigateToProject = useCallback(() => {
    blurAllInputs();
    router.push("/(protected)/pins/new/select-project");
  }, [blurAllInputs, router]);

  const handleNavigateToFollowers = useCallback(() => {
    blurAllInputs();
    router.push("/pins/new/followers");
  }, [blurAllInputs, router]);

  const handleNavigateToGroup = useCallback(() => {
    blurAllInputs();
    router.push("/pins/new/select-group");
  }, [blurAllInputs, router]);

  const handleNavigateToDueDate = useCallback(() => {
    if (openDueDatePicker) {
      // Use bottom sheet if callback is provided
      openDueDatePicker();
    } else {
      // Fallback to navigation for other contexts (e.g., pin details)
      blurAllInputs();
      router.push({
        pathname: "/(protected)/pins/new/date-picker",
        params: { type: "dueDate" },
      });
    }
  }, [blurAllInputs, router, openDueDatePicker]);

  const handleRecurringToggle = useCallback(
    (value: boolean) => {
      setRecurrence({ enabled: value });
      if (value) {
        setTimeout(() => scrollToEnd(), 100);
        mixpanel.track("Recurring Pin Enabled");
      } else {
        mixpanel.track("Recurring Pin Disabled");
      }
    },
    [setRecurrence, scrollToEnd],
  );

  const handlePrivateToggle = useCallback(
    (value: boolean) => {
      setPrivateFlag(value);
      if (value && currentUser) {
        const pinAssignee: PinAssignee = {
          user: currentUser,
          assignedToDepartment: currentUser.department,
        };
        setAssignee(pinAssignee);
      }
    },
    [setPrivateFlag, currentUser, setAssignee],
  );

  return {
    handleNavigateToAssignee,
    handleNavigateToEquipment,
    handleNavigateToInventory,
    handleNavigateToProject,
    handleNavigateToFollowers,
    handleNavigateToGroup,
    handleNavigateToDueDate,
    handleRecurringToggle,
    handlePrivateToggle,
  } as UseHandlersReturn;
};
