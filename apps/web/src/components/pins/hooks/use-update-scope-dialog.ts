import type { Pin } from "@pin/contracts/entities";
import { useCallback, useState } from "react";

export type UpdateScope = "this_instance" | "this_and_future";

interface UseUpdateScopeDialogOptions {
  pin: Pin;
}

export function useUpdateScopeDialog({ pin }: UseUpdateScopeDialogOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    ((scope?: UpdateScope) => void | Promise<void>) | null
  >(null);

  const isParentPin = !!pin.recurrenceTemplate;
  const isChildRecurringPin = !!pin.recurrenceId;
  const dueDateTime = pin.dueDateTime;

  /**
   * Execute an action, showing the scope dialog if needed for recurring pins
   * @param action - Function to execute, receives optional updateScope parameter
   * @param checkChanges - Optional function to determine if changes warrant showing the dialog
   */
  const executeWithScope = useCallback(
    async (
      action: (scope?: UpdateScope) => void | Promise<void>,
      checkChanges?: () => boolean,
    ) => {
      // If checkChanges is provided and returns false, execute without scope
      if (checkChanges && !checkChanges()) {
        await action();
        return;
      }

      // Parent pins: always apply to this and all future instances
      if (isParentPin) {
        await action("this_and_future");
        return;
      }

      // Child recurring pins: show modal to let user choose
      if (isChildRecurringPin && dueDateTime) {
        setPendingAction(() => action);
        setIsOpen(true);
        return;
      }

      // Non-recurring pin: execute without scope
      await action();
    },
    [isParentPin, isChildRecurringPin, dueDateTime],
  );

  const handleConfirm = useCallback(
    async (scope: UpdateScope) => {
      if (pendingAction) {
        await pendingAction(scope);
        setPendingAction(null);
      }
      setIsOpen(false);
    },
    [pendingAction],
  );

  const handleCancel = useCallback(() => {
    setPendingAction(null);
    setIsOpen(false);
  }, []);

  return {
    isOpen,
    dueDateTime,
    executeWithScope,
    handleConfirm,
    handleCancel,
  };
}
