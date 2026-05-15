"use client";

import { IconPicker } from "@/components/icon-picker";
import { useUpdateDepartment } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Colors from "@/lib/colors";
import { updateTeamSchema, type UpdateTeamFormData } from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Department } from "@pin/contracts/entities";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

interface TeamEditDialogProps {
  team: Department;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TeamEditDialog({
  team,
  open,
  onOpenChange,
}: TeamEditDialogProps) {
  const updateDepartment = useUpdateDepartment();

  const form = useForm<UpdateTeamFormData>({
    resolver: zodResolver(updateTeamSchema),
    defaultValues: {
      name: team.name,
      description: team.description || "",
      color: team.color || Colors.blue.medium,
      icon: team.icon || "",
    },
  });

  const watchedColor = useWatch({ control: form.control, name: "color" });

  useEffect(() => {
    if (open) {
      form.reset({
        name: team.name,
        description: team.description || "",
        color: team.color || Colors.blue.medium,
        icon: team.icon || "",
      });
    }
  }, [open, team, form]);

  const handleSubmit = async (data: UpdateTeamFormData) => {
    await updateDepartment.mutateAsync({
      id: team.id,
      data,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Team</DialogTitle>
          <DialogDescription>Update team information.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 py-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief description of this team's responsibilities..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input
                        type="color"
                        {...field}
                        className="w-16 h-10 p-1"
                      />
                    </FormControl>
                    <FormControl>
                      <Input {...field} className="flex-1" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon</FormLabel>
                  <FormControl>
                    <IconPicker
                      value={field.value}
                      onChange={field.onChange}
                      color={watchedColor || Colors.blue.medium}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={form.handleSubmit(handleSubmit)}
            disabled={updateDepartment.isPending}
          >
            {updateDepartment.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
