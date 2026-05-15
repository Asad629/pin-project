"use client";

import { useRoles } from "@/components/roles/hooks/use-roles";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateUser } from "@/components/users/hooks/use-users";
import Colors from "@/lib/colors";
import { updateUserSchema, type UpdateUserFormData } from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import type { User } from "@pin/contracts/entities";
import { ChevronsUpDown } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";

interface UserEditDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserEditDialog({
  user,
  open,
  onOpenChange,
}: UserEditDialogProps) {
  const { data: departments = [] } = useDepartments();
  const { data: roles = [] } = useRoles();
  const updateUser = useUpdateUser();

  const form = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || "",
      roleId: user.role.id,
      departmentIds: user.departments?.map((d) => d.id) || [],
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || "",
        roleId: user.role.id,
        departmentIds: user.departments?.map((d) => d.id) || [],
      });
    }
  }, [open, user, form]);

  const selectedRoleId = useWatch({ control: form.control, name: "roleId" });
  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId),
    [roles, selectedRoleId],
  );
  const isAllScope = selectedRole?.scope === "ALL";

  const handleSubmit = async (data: UpdateUserFormData) => {
    const role = roles.find((r) => r.id === data.roleId);
    if (role?.scope === "TEAMS" && data.departmentIds.length === 0) {
      form.setError("departmentIds", {
        message: "At least one department is required for this role",
      });
      return;
    }

    await updateUser.mutateAsync({
      id: user.id,
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
        roleId: data.roleId,
        departmentIds: data.departmentIds,
      },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update user information and permissions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 py-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="roleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="departmentIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departments</FormLabel>
                  <Popover modal={false}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full justify-between font-normal"
                        >
                          {field.value && field.value.length > 0
                            ? `${field.value.length} department${field.value.length > 1 ? "s" : ""} selected`
                            : "Select departments"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-75 p-0"
                      align="start"
                      disablePortal
                    >
                      <div className="p-2 border-b">
                        <div className="flex items-center gap-2 p-2 hover:bg-muted rounded">
                          <Checkbox
                            checked={
                              field.value?.length === departments.length &&
                              departments.length > 0
                            }
                            onCheckedChange={(checked) => {
                              if (checked) {
                                field.onChange(departments.map((d) => d.id));
                              } else {
                                field.onChange([]);
                              }
                            }}
                          />
                          <span className="text-sm font-medium">
                            Select All
                          </span>
                        </div>
                      </div>
                      <div className="max-h-48 overflow-y-auto p-2">
                        {departments.map((dept) => (
                          <div
                            key={dept.id}
                            className="flex items-center gap-2 p-2 hover:bg-muted rounded"
                          >
                            <Checkbox
                              checked={field.value?.includes(dept.id) || false}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, dept.id]);
                                } else {
                                  field.onChange(
                                    current.filter(
                                      (id: string) => id !== dept.id,
                                    ),
                                  );
                                }
                              }}
                            />
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: dept.color || Colors.gray.dark,
                              }}
                            >
                              {dept.icon && (
                                <Image
                                  src={dept.icon}
                                  alt=""
                                  width={12}
                                  height={12}
                                  className="w-3 h-3"
                                  style={{
                                    filter: "brightness(0) invert(1)",
                                  }}
                                  unoptimized
                                />
                              )}
                            </div>
                            <span className="text-sm">{dept.name}</span>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  {selectedRole && (
                    <FormDescription>
                      {isAllScope
                        ? "Optional for this role \u2014 departments control notification preferences only"
                        : "Required \u2014 determines which data this user can access"}
                    </FormDescription>
                  )}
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
            disabled={updateUser.isPending}
          >
            {updateUser.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
