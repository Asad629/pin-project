import React from "react";
import FormField from "shared/components/forms/FormField";

interface EmailFormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required: boolean;
  placeholder?: string;
  error?: string;
}

export default function EmailFormField(props: EmailFormFieldProps) {
  return (
    <FormField
      {...props}
      type="email"
      validate
      placeholder={props.placeholder || "email@example.com"}
    />
  );
}
