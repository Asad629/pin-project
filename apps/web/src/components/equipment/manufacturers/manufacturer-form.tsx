"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  createManufacturerSchema,
  type CreateManufacturerFormData,
} from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";

interface ManufacturerFormProps {
  defaultValues?: Partial<CreateManufacturerFormData>;
  onSubmit: (data: CreateManufacturerFormData) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function ManufacturerForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel = "Save",
}: ManufacturerFormProps) {
  const form = useForm<CreateManufacturerFormData>({
    resolver: zodResolver(createManufacturerSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      logo: defaultValues?.logo || "",
    },
  });

  const logo = useWatch({ control: form.control, name: "logo" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Enter manufacturer name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="logo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Logo URL</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value || ""}
                  placeholder="https://example.com/logo.png"
                />
              </FormControl>
              <FormDescription>
                Enter a URL to a logo image (optional)
              </FormDescription>
              <FormMessage />
              {logo && (
                <div className="mt-2 p-4 border rounded-md bg-muted/50">
                  <p className="text-sm font-medium mb-2">Preview:</p>
                  <Image
                    src={logo}
                    alt="Logo preview"
                    width={200}
                    height={64}
                    className="h-16 w-auto object-contain"
                    unoptimized
                  />
                </div>
              )}
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                <span>Saving</span>
              </span>
            ) : (
              submitLabel
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
