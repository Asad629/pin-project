"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  useDeletePinGroup,
  usePinGroup,
  usePinGroupPins,
  useUpdatePinGroup,
} from "@/components/pins/hooks/use-pin-groups";
import { headerButtonStyles } from "@/components/shared/header-button";
import { DataTable } from "@/components/shared/tables/data-table";
import { usePinTableColumns } from "@/components/shared/tables/use-pin-table-columns";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { Pin } from "@pin/contracts/entities";
import { AlertTriangle, Layers, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface EditFormData {
  title: string;
  description: string;
}

export default function GroupDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: group, isLoading, error } = usePinGroup(id);
  const [pinsPage, setPinsPage] = useState(0);
  const PAGE_SIZE = 25;
  const {
    data: pinsResponse,
    isLoading: isPinsLoading,
    error: pinsError,
  } = usePinGroupPins(id, pinsPage, PAGE_SIZE);

  const canDeletePins = useHasPermission("pins.delete");
  const deleteGroup = useDeletePinGroup();
  const updateGroup = useUpdatePinGroup();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const columns = usePinTableColumns({ showLocation: true });

  const pins = pinsResponse?.data ?? [];
  const totalCount = pinsResponse?.meta?.totalCount ?? 0;

  const isRestricted = (pin: Pin) => !!pin.restricted;

  const handleRowClick = useCallback(
    (pin: Pin) => {
      if (isRestricted(pin)) return;
      router.push(`/pins/${pin.id}`);
    },
    [router],
  );

  const getRowClassName = useCallback(
    (pin: Pin) =>
      isRestricted(pin)
        ? "opacity-50 cursor-not-allowed hover:bg-transparent"
        : undefined,
    [],
  );

  const form = useForm<EditFormData>({
    defaultValues: {
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (group) {
      form.reset({
        title: group.title,
        description: group.description || "",
      });
    }
  }, [group, form]);

  const handleDelete = async () => {
    try {
      await deleteGroup.mutateAsync(id);
      setShowDeleteConfirm(false);
      router.push("/pins/groups");
    } catch (error) {
      console.error("Failed to delete group:", error);
    }
  };

  const handleEdit = async (data: EditFormData) => {
    try {
      await updateGroup.mutateAsync({
        id,
        data: {
          title: data.title,
          description: data.description || undefined,
        },
      });
      setShowEditDialog(false);
    } catch (error) {
      console.error("Failed to update group:", error);
    }
  };

  const canDelete = group?.totalPinCount === 0 || pins.length === 0;

  return (
    <>
      <PageShell>
        <PageHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/pins/groups">Groups</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {group && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-50 truncate">
                      {group.title}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {group && (
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setShowEditDialog(true)}
                className={headerButtonStyles()}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              {canDeletePins && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={!canDelete || deleteGroup.isPending}
                  className={headerButtonStyles("red")}
                  title={
                    !canDelete
                      ? "Remove all pins before deleting group"
                      : undefined
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          )}
        </PageHeader>

        <div className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Spinner className="h-8 w-8" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Failed to load group</p>
              <p className="text-sm">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
          ) : !group ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <Layers className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Group not found</p>
            </div>
          ) : (
            <>
              <div className="bg-surface border-b px-4">
                <div className="flex items-center gap-4 py-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                    <Layers className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
                      {group.title}
                    </h1>
                    {group.description && (
                      <p className="text-sm text-muted-foreground truncate">
                        {group.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <DataTable
                  data={pins}
                  columns={columns}
                  hideHeader
                  isLoading={isPinsLoading}
                  error={
                    pinsError instanceof Error ? pinsError.message : undefined
                  }
                  showActions={false}
                  onRowClick={handleRowClick}
                  getRowClassName={getRowClassName}
                  totalCount={totalCount}
                  pageSize={PAGE_SIZE}
                  currentPage={pinsPage}
                  onPageChange={setPinsPage}
                />
              </div>
            </>
          )}
        </div>
      </PageShell>

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Group</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{group?.title}&quot;? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteGroup.isPending}
            >
              {deleteGroup.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
            <DialogDescription>
              Update the group title and description.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleEdit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="title"
                rules={{ required: "Title is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter group title" {...field} />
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
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add a description for this group"
                        className="min-h-25 resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateGroup.isPending}>
                  {updateGroup.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
