import React from "react";
import FormField from "shared/components/forms/FormField";

interface TextareaFormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required: boolean;
  placeholder?: string;
  error?: string;
}

export default function TextareaFormField(props: TextareaFormFieldProps) {
  return <FormField {...props} type="textarea" multiline numberOfLines={4} />;
}
