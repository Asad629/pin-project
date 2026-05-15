import { useCallback } from "react";
import { mixpanel } from "src/mixpanel";
import type { ChecklistItem } from "src/stores/newPinStore";

interface ChecklistManagementOptions {
  checklistItems: ChecklistItem[];
  setChecklistItems: (items: ChecklistItem[]) => void;
}

interface UseChecklistManagementReturn {
  addChecklistItem: () => void;
  removeChecklistItem: (index: number) => void;
  updateChecklistItem: (index: number, text: string) => void;
}

/**
 * Hook to manage checklist item operations (add, remove, update).
 * All operations are memoized and include analytics tracking.
 *
 * @param options - Configuration object
 * @param options.checklistItems - Current array of checklist items
 * @param options.setChecklistItems - Function to update checklist items state
 *
 * @returns Object containing memoized checklist management functions
 *
 * @example
 * ```tsx
 * const { addChecklistItem, removeChecklistItem, updateChecklistItem } =
 *   useChecklistManagement({ checklistItems, setChecklistItems });
 * ```
 */
export const useChecklistManagement = ({
  checklistItems,
  setChecklistItems,
}: ChecklistManagementOptions) => {
  const addChecklistItem = useCallback(() => {
    const newItem: ChecklistItem = {
      id: `checklist-${Date.now()}-${Math.random()}`,
      text: "",
    };
    setChecklistItems([...checklistItems, newItem]);
    mixpanel.track("New Pin Checklist Item Added");
  }, [checklistItems, setChecklistItems]);

  const removeChecklistItem = useCallback(
    (index: number) => {
      setChecklistItems(checklistItems.filter((_, i) => i !== index));
      mixpanel.track("New Pin Checklist Item Removed");
    },
    [checklistItems, setChecklistItems],
  );

  const updateChecklistItem = useCallback(
    (index: number, text: string) => {
      setChecklistItems(
        checklistItems.map((item, i) =>
          i === index ? { ...item, text } : item,
        ),
      );
    },
    [checklistItems, setChecklistItems],
  );

  return {
    addChecklistItem,
    removeChecklistItem,
    updateChecklistItem,
  } as UseChecklistManagementReturn;
};
