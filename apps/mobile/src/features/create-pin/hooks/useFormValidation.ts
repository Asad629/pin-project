import { useMemo } from "react";
import type { PinAssignee } from "src/stores/newPinStore";

interface ValidationOptions {
  assignee: PinAssignee | null;
  titlePin: string;
  isUploading: boolean;
  isSubmitting: boolean;
}

interface UseFormValidationReturn {
  isFormDisabled: boolean;
}

export const useFormValidation = ({
  assignee,
  titlePin,
  isUploading,
  isSubmitting,
}: ValidationOptions) => {
  const isFormDisabled = useMemo(() => {
    return !assignee || !titlePin || isUploading || isSubmitting;
  }, [assignee, titlePin, isUploading, isSubmitting]);

  return { isFormDisabled } as UseFormValidationReturn;
};
