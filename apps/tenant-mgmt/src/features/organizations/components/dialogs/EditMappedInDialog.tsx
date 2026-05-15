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
import { Spinner } from "@/components/ui/spinner";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Tenant } from "@pin/contracts/entities";
import type { UpdateTenantRequest } from "@pin/contracts/tenants";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useUpdateOrganization } from "../../hooks/use-organizations";
import { mappedInSchema, type MappedInFormData } from "../../schemas";

interface EditMappedInDialogProps {
  open: boolean;
  onClose: () => void;
  organization: Tenant;
}

export function EditMappedInDialog({
  open,
  onClose,
  organization,
}: EditMappedInDialogProps) {
  const updateOrganization = useUpdateOrganization();

  const form = useForm<MappedInFormData>({
    resolver: zodResolver(mappedInSchema),
    defaultValues: {
      mappedInMapId: "",
      mappedInClientId: "",
      mappedInClientSecret: "",
      mapDefaultBearing: "",
      mapDefaultZoom: "",
      mapDefaultPitch: "",
      mapMinZoom: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        mappedInMapId: organization.mapConfig?.mapId || "",
        mappedInClientId: organization.mapConfig?.key || "",
        mappedInClientSecret: "",
        mapDefaultBearing:
          organization.mapConfig?.defaultBearing?.toString() ?? "",
        mapDefaultZoom: organization.mapConfig?.defaultZoom?.toString() ?? "",
        mapDefaultPitch: organization.mapConfig?.defaultPitch?.toString() ?? "",
        mapMinZoom: organization.mapConfig?.minZoom?.toString() ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only reset when dialog opens
  }, [open]);

  const handleSubmit = async (data: MappedInFormData) => {
    const {
      mappedInClientSecret,
      mapDefaultBearing,
      mapDefaultZoom,
      mapDefaultPitch,
      mapMinZoom,
      ...restData
    } = data;

    const request: UpdateTenantRequest = {
      ...restData,
      ...(mappedInClientSecret && { mappedInClientSecret }),
      ...(mapDefaultBearing !== "" && {
        mapDefaultBearing: Number(mapDefaultBearing),
      }),
      ...(mapDefaultZoom !== "" && {
        mapDefaultZoom: Number(mapDefaultZoom),
      }),
      ...(mapDefaultPitch !== "" && {
        mapDefaultPitch: Number(mapDefaultPitch),
      }),
      ...(mapMinZoom !== "" && { mapMinZoom: Number(mapMinZoom) }),
    };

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
          <DialogTitle>Edit Mappedin Configuration</DialogTitle>
          <DialogDescription>
            Update Mappedin API credentials and map settings.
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
                name="mappedInMapId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Map ID</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mappedInClientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client ID</FormLabel>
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
              name="mappedInClientSecret"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client Secret</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••••••••••••••••••••••••••••••••••••••••••••"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {(
                [
                  "mapDefaultBearing",
                  "mapDefaultZoom",
                  "mapDefaultPitch",
                  "mapMinZoom",
                ] as const
              ).map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {name === "mapDefaultBearing"
                          ? "Default Bearing"
                          : name === "mapDefaultZoom"
                            ? "Default Zoom"
                            : name === "mapDefaultPitch"
                              ? "Default Pitch"
                              : "Min Zoom"}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" step="any" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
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
