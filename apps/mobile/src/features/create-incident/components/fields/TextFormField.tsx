import React from "react";
import FormField from "shared/components/forms/FormField";

interface TextFormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required: boolean;
  placeholder?: string;
  error?: string;
}

export default function TextFormField(props: TextFormFieldProps) {
  return <FormField {...props} type="text" />;
}
