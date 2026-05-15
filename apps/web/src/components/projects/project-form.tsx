"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { FollowersDialog } from "@/components/shared/dialogs/followers-dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { createProjectSchema, updateProjectSchema } from "@/lib/schemas";
import { getFullName } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Project, User } from "@pin/contracts/entities";
import type { ProjectStatus } from "@pin/contracts/projects";
import dayjs from "dayjs";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface ProjectFormProps {
  mode: "create" | "edit";
  initialProject?: Project | null;
  isSubmitting?: boolean;
  submitLabel: string;
  onSubmit: (data: {
    title: string;
    description?: string;
    targetDate?: string | null;
    status?: ProjectStatus;
    followerIds?: string[];
    categories?: { name: string; color: string }[];
  }) => Promise<void>;
  onCancel: () => void;
}

interface ProjectFormValues {
  title: string;
  description?: string;
  targetDate?: string | null;
  status?: ProjectStatus;
}

interface CategoryDraft {
  name: string;
  color: string;
}

const DEFAULT_CATEGORY_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
];

function toLocalDate(value?: string | null) {
  if (!value) return "";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "";
}

function toIsoOrNull(value?: string | null) {
  if (!value) return null;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.startOf("day").toISOString() : null;
}

export function ProjectForm({
  mode,
  initialProject,
  isSubmitting = false,
  submitLabel,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const isEdit = mode === "edit";

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(isEdit ? updateProjectSchema : createProjectSchema),
    defaultValues: {
      title: initialProject?.title ?? "",
      description: initialProject?.description ?? "",
      targetDate: toLocalDate(initialProject?.targetDate),
      ...(isEdit ? { status: initialProject?.status ?? "ACTIVE" } : {}),
    },
  });

  const [followers, setFollowers] = useState<User[]>([]);
  const [followersDialogOpen, setFollowersDialogOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryDraft[]>([]);

  const addCategoryRow = () => {
    const nextColor =
      DEFAULT_CATEGORY_COLORS[
        categories.length % DEFAULT_CATEGORY_COLORS.length
      ];
    setCategories((prev) => [...prev, { name: "", color: nextColor }]);
  };

  const updateCategoryAt = (index: number, next: Partial<CategoryDraft>) => {
    setCategories((prev) =>
      prev.map((cat, i) => (i === index ? { ...cat, ...next } : cat)),
    );
  };

  const removeCategoryAt = (index: number) => {
    setCategories((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (data: ProjectFormValues) => {
    const validCategories = categories
      .map((c) => ({ name: c.name.trim(), color: c.color }))
      .filter((c) => c.name.length > 0);

    await onSubmit({
      title: data.title,
      description: data.description?.trim() || undefined,
      targetDate: toIsoOrNull(data.targetDate),
      ...(isEdit
        ? { status: data.status as ProjectStatus | undefined }
        : {
            followerIds: followers.map((u) => u.id),
            categories: validCategories,
          }),
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="rounded-lg border bg-surface p-6 space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} autoFocus />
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
                    {...field}
                    value={field.value ?? ""}
                    rows={4}
                    className="resize-none"
                    placeholder="Add context for this project..."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="targetDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target completion date</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {isEdit && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    value={field.value ?? "ACTIVE"}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        {!isEdit && (
          <div className="rounded-lg border bg-surface p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>Followers</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Followers can view and edit this project. You will be added
                  automatically.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFollowersDialogOpen(true)}
              >
                {followers.length > 0 ? "Edit followers" : "Add followers"}
              </Button>
            </div>
            {followers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {followers.map((user) => (
                  <span
                    key={user.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background"
                  >
                    <UserAvatar user={user} size={20} />
                    <span className="text-sm">{getFullName(user)}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        )}

        {!isEdit && (
          <div className="rounded-lg border bg-surface p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>Categories</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Optional groups to organize pins. You can add more later.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCategoryRow}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add category
              </Button>
            </div>
            {categories.length > 0 ? (
              <div className="space-y-2">
                {categories.map((cat, index) => (
                  <div
                    key={index}
                    className="grid gap-2 sm:grid-cols-[1fr_80px_auto] items-center"
                  >
                    <Input
                      value={cat.name}
                      onChange={(e) =>
                        updateCategoryAt(index, { name: e.target.value })
                      }
                      placeholder="Category name"
                    />
                    <Input
                      type="color"
                      value={cat.color}
                      onChange={(e) =>
                        updateCategoryAt(index, { color: e.target.value })
                      }
                      className="h-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCategoryAt(index)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                      <span className="sr-only">Remove category</span>
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                <span>{submitLabel}</span>
              </span>
            ) : (
              submitLabel
            )}
          </Button>
        </div>
      </form>

      {!isEdit && (
        <FollowersDialog
          open={followersDialogOpen}
          onOpenChange={setFollowersDialogOpen}
          value={followers}
          onSave={(next) => {
            setFollowers(next);
            setFollowersDialogOpen(false);
          }}
        />
      )}
    </Form>
  );
}
