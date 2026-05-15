import { useCallback, useState } from "react";

interface UseFormStateReturn<T extends Record<string, unknown>> {
  formData: T;
  formErrors: Record<string, string>;
  isSubmitting: boolean;

  setFormData: React.Dispatch<React.SetStateAction<T>>;
  setField: <K extends keyof T>(key: K, value: T[K]) => void;
  setError: (key: string, message: string) => void;
  setErrors: (errors: Record<string, string>) => void;
  clearErrors: () => void;
  resetForm: (data?: T) => void;
  setSubmitting: (value: boolean) => void;
}

export function useFormState<T extends Record<string, unknown>>(
  initialData: T,
): UseFormStateReturn<T> {
  const [formData, setFormData] = useState<T>(initialData);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setError = useCallback((key: string, message: string) => {
    setFormErrors((prev) => ({ ...prev, [key]: message }));
  }, []);

  const setErrors = useCallback((errors: Record<string, string>) => {
    setFormErrors(errors);
  }, []);

  const clearErrors = useCallback(() => {
    setFormErrors({});
  }, []);

  const resetForm = useCallback(
    (data?: T) => {
      setFormData(data ?? initialData);
      setFormErrors({});
    },
    [initialData],
  );

  const setSubmitting = useCallback((value: boolean) => {
    setIsSubmitting(value);
  }, []);

  return {
    formData,
    formErrors,
    isSubmitting,
    setFormData,
    setField,
    setError,
    setErrors,
    clearErrors,
    resetForm,
    setSubmitting,
  };
}
