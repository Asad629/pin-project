"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Tenant } from "@pin/contracts/entities";
import type { UpdateTenantRequest } from "@pin/contracts/tenants";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useUpdateOrganization } from "../../hooks/use-organizations";
import { orgDetailsSchema, type OrgDetailsFormData } from "../../schemas";

interface EditOrgDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  organization: Tenant;
}

export function EditOrgDetailsDialog({
  open,
  onClose,
  organization,
}: EditOrgDetailsDialogProps) {
  const updateOrganization = useUpdateOrganization();

  const form = useForm<OrgDetailsFormData>({
    resolver: zodResolver(orgDetailsSchema),
    defaultValues: {
      name: "",
      code: "",
      plan: "standard",
      timezone: "America/New_York",
      active: true,
      logoUrl: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: organization.name,
        code: organization.code,
        plan: organization.plan,
        timezone: organization.timezone,
        active: organization.active,
        logoUrl: organization.logoUrl || "",
      });
    }
  }, [open, organization, form]);

  const handleSubmit = async (data: OrgDetailsFormData) => {
    const request: UpdateTenantRequest = data;

    await updateOrganization.mutateAsync({
      id: organization.id,
      data: request,
    });

    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Organization Details</DialogTitle>
          <DialogDescription>
            Update basic organization information.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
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
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="plan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plan</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="active"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={(val) => field.onChange(val === "true")}
                      value={field.value ? "true" : "false"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">Active</SelectItem>
                        <SelectItem value="false">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timezone</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="America/New_York">
                          Eastern (New York)
                        </SelectItem>
                        <SelectItem value="America/Chicago">
                          Central (Chicago)
                        </SelectItem>
                        <SelectItem value="America/Denver">
                          Mountain (Denver)
                        </SelectItem>
                        <SelectItem value="America/Los_Angeles">
                          Pacific (Los Angeles)
                        </SelectItem>
                        <SelectItem value="America/Anchorage">
                          Alaska
                        </SelectItem>
                        <SelectItem value="Pacific/Honolulu">Hawaii</SelectItem>
                        <SelectItem value="America/Phoenix">
                          Arizona (Phoenix)
                        </SelectItem>
                        <SelectItem value="America/Toronto">Toronto</SelectItem>
                        <SelectItem value="America/Vancouver">
                          Vancouver
                        </SelectItem>
                        <SelectItem value="Europe/London">London</SelectItem>
                        <SelectItem value="Europe/Paris">Paris</SelectItem>
                        <SelectItem value="Europe/Berlin">Berlin</SelectItem>
                        <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                        <SelectItem value="Asia/Shanghai">Shanghai</SelectItem>
                        <SelectItem value="Asia/Singapore">
                          Singapore
                        </SelectItem>
                        <SelectItem value="Australia/Sydney">Sydney</SelectItem>
                        <SelectItem value="UTC">UTC</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="logoUrl"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Logo URL</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  updateOrganization.isPending || !form.formState.isDirty
                }
              >
                {updateOrganization.isPending && <Spinner className="mr-2" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
