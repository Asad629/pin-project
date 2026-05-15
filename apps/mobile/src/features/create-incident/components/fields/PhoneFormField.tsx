import React from "react";
import FormField from "shared/components/forms/FormField";

interface PhoneFormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required: boolean;
  placeholder?: string;
  error?: string;
}

export default function PhoneFormField(props: PhoneFormFieldProps) {
  return (
    <FormField
      {...props}
      type="phone"
      validate
      placeholder={props.placeholder || "(555) 123-4567"}
    />
  );
}
