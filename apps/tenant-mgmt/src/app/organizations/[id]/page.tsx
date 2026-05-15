"use client";

import { AppSidebar } from "@/components/app-sidebar";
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
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { LevelsSection } from "@/features/organizations/components/LevelsSection";
import {
  useOrganization,
  useUpdateOrganization,
} from "@/features/organizations/hooks";
import {
  mappedInSchema,
  orgDetailsSchema,
  type MappedInFormData,
  type OrgDetailsFormData,
} from "@/features/organizations/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Tenant } from "@pin/contracts/entities";
import type {
  TenantLevelRequest,
  UpdateTenantRequest,
} from "@pin/contracts/tenants";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";

const TIMEZONES = [
  ["America/New_York", "Eastern (New York)"],
  ["America/Chicago", "Central (Chicago)"],
  ["America/Denver", "Mountain (Denver)"],
  ["America/Los_Angeles", "Pacific (Los Angeles)"],
  ["America/Anchorage", "Alaska"],
  ["Pacific/Honolulu", "Hawaii"],
  ["America/Phoenix", "Arizona (Phoenix)"],
  ["America/Toronto", "Toronto"],
  ["America/Vancouver", "Vancouver"],
  ["Europe/London", "London"],
  ["Europe/Paris", "Paris"],
  ["Europe/Berlin", "Berlin"],
  ["Asia/Tokyo", "Tokyo"],
  ["Asia/Shanghai", "Shanghai"],
  ["Asia/Singapore", "Singapore"],
  ["Australia/Sydney", "Sydney"],
  ["UTC", "UTC"],
] as const;

type GeneralFieldName = keyof OrgDetailsFormData;
type MappedInFieldName = keyof MappedInFormData;

function formatDateTime(date: Date | string | null | undefined) {
  return date ? new Date(date).toLocaleString() : "-";
}

function getGeneralValues(organization: Tenant): OrgDetailsFormData {
  return {
    name: organization.name,
    code: organization.code,
    plan: organization.plan,
    timezone: organization.timezone || "America/New_York",
    active: organization.active,
    logoUrl: organization.logoUrl || "",
  };
}

function getMappedInValues(organization: Tenant): MappedInFormData {
  return {
    mappedInMapId: organization.mapConfig?.mapId || "",
    mappedInClientId: organization.mapConfig?.key || "",
    mappedInClientSecret: "",
    mapDefaultBearing: organization.mapConfig?.defaultBearing?.toString() ?? "",
    mapDefaultZoom: organization.mapConfig?.defaultZoom?.toString() ?? "",
    mapDefaultPitch: organization.mapConfig?.defaultPitch?.toString() ?? "",
    mapMinZoom: organization.mapConfig?.minZoom?.toString() ?? "",
  };
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border/70 bg-surface-raised shadow-[var(--shadow-xs)]">
      <div className="border-b border-border/70 px-6 py-5">
        <h2 className="text-base font-semibold tracking-tight text-heading">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function MetadataRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="grid items-center gap-1 px-6 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd
        className={
          mono
            ? "min-w-0 break-all font-mono text-sm text-muted-foreground"
            : "min-w-0 break-words text-sm text-muted-foreground"
        }
      >
        {value}
      </dd>
    </div>
  );
}

function FieldActions({
  isDirty,
  isSaving,
  isSaveDisabled,
  onCancel,
  onSave,
}: {
  isDirty: boolean;
  isSaving: boolean;
  isSaveDisabled?: boolean;
  onCancel: () => void;
  onSave: () => void;
}) {
  if (!isDirty) return null;
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-9"
        onClick={onCancel}
        disabled={isSaving}
      >
        Cancel
      </Button>
      <Button
        type="button"
        size="sm"
        className="h-9"
        onClick={onSave}
        disabled={isSaving || isSaveDisabled}
      >
        {isSaving && <Spinner className="mr-2" />}
        Save
      </Button>
    </div>
  );
}

function EditableFieldRow({
  label,
  children,
  isDirty,
  isSaving,
  isSaveDisabled,
  onCancel,
  onSave,
}: {
  label: string;
  children: ReactNode;
  isDirty: boolean;
  isSaving: boolean;
  isSaveDisabled?: boolean;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <FormItem className="grid items-center gap-2 px-6 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
      <FormLabel className="text-sm font-medium text-muted-foreground">
        {label}
      </FormLabel>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <div className="min-w-0 max-w-md flex-1">{children}</div>
          <FieldActions
            isDirty={isDirty}
            isSaving={isSaving}
            isSaveDisabled={isSaveDisabled}
            onCancel={onCancel}
            onSave={onSave}
          />
        </div>
        <FormMessage />
      </div>
    </FormItem>
  );
}

function generalFieldRequest(
  field: GeneralFieldName,
  values: OrgDetailsFormData,
): UpdateTenantRequest {
  return { [field]: values[field] } as UpdateTenantRequest;
}

function mappedInFieldRequest(
  field: MappedInFieldName,
  values: MappedInFormData,
): UpdateTenantRequest {
  switch (field) {
    case "mappedInMapId":
      return { mappedInMapId: values.mappedInMapId };
    case "mappedInClientId":
      return { mappedInClientId: values.mappedInClientId };
    case "mappedInClientSecret":
      return values.mappedInClientSecret
        ? { mappedInClientSecret: values.mappedInClientSecret }
        : {};
    case "mapDefaultBearing":
      return values.mapDefaultBearing !== ""
        ? { mapDefaultBearing: Number(values.mapDefaultBearing) }
        : {};
    case "mapDefaultZoom":
      return values.mapDefaultZoom !== ""
        ? { mapDefaultZoom: Number(values.mapDefaultZoom) }
        : {};
    case "mapDefaultPitch":
      return values.mapDefaultPitch !== ""
        ? { mapDefaultPitch: Number(values.mapDefaultPitch) }
        : {};
    case "mapMinZoom":
      return values.mapMinZoom !== ""
        ? { mapMinZoom: Number(values.mapMinZoom) }
        : {};
  }
}

function isMappedInFieldSaveDisabled(
  field: MappedInFieldName,
  values: MappedInFormData,
) {
  return (
    (field === "mappedInClientSecret" && values.mappedInClientSecret === "") ||
    (field === "mapDefaultBearing" && values.mapDefaultBearing === "") ||
    (field === "mapDefaultZoom" && values.mapDefaultZoom === "") ||
    (field === "mapDefaultPitch" && values.mapDefaultPitch === "") ||
    (field === "mapMinZoom" && values.mapMinZoom === "")
  );
}

export default function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: organization, isLoading, error } = useOrganization(id);
  const updateOrganization = useUpdateOrganization();
  const [savingGeneralField, setSavingGeneralField] =
    useState<GeneralFieldName | null>(null);
  const [savingMappedInField, setSavingMappedInField] =
    useState<MappedInFieldName | null>(null);
  const [isSavingLevels, setIsSavingLevels] = useState(false);
  const [pendingLevels, setPendingLevels] = useState<
    TenantLevelRequest[] | null
  >(null);

  const generalForm = useForm<OrgDetailsFormData>({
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

  const mappedInForm = useForm<MappedInFormData>({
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
    if (!organization) return;
    generalForm.reset(getGeneralValues(organization));
    mappedInForm.reset(getMappedInValues(organization));
    setPendingLevels(null);
  }, [generalForm, mappedInForm, organization]);

  const saveGeneralField = async (field: GeneralFieldName) => {
    if (!organization) return;
    const values = generalForm.getValues();

    setSavingGeneralField(field);
    try {
      await updateOrganization.mutateAsync({
        id: organization.id,
        data: generalFieldRequest(field, values),
      });
      generalForm.resetField(field, { defaultValue: values[field] });
    } catch {
      // useUpdateOrganization owns alerting; keep the field dirty for retry.
    } finally {
      setSavingGeneralField(null);
    }
  };

  const saveMappedInField = async (field: MappedInFieldName) => {
    if (!organization) return;
    const values = mappedInForm.getValues();

    setSavingMappedInField(field);
    try {
      await updateOrganization.mutateAsync({
        id: organization.id,
        data: mappedInFieldRequest(field, values),
      });
      mappedInForm.resetField(field, { defaultValue: values[field] });
    } catch {
      // useUpdateOrganization owns alerting; keep the field dirty for retry.
    } finally {
      setSavingMappedInField(null);
    }
  };

  const saveLevels = async () => {
    if (!organization || !pendingLevels) return;

    setIsSavingLevels(true);
    try {
      await updateOrganization.mutateAsync({
        id: organization.id,
        data: { levels: pendingLevels },
      });
      setPendingLevels(null);
    } catch {
      // useUpdateOrganization owns alerting; keep pending changes for retry.
    } finally {
      setIsSavingLevels(false);
    }
  };

  const generalDirtyFields = generalForm.formState.dirtyFields;
  const mappedInDirtyFields = mappedInForm.formState.dirtyFields;
  const mappedInValues = mappedInForm.watch();

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex h-svh flex-col overflow-hidden bg-page">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-header-border bg-header px-4 backdrop-blur-xl">
          <SidebarTrigger />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/organizations">Organizations</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Spinner className="h-3 w-3" />
                      Loading
                    </span>
                  ) : (
                    organization?.name || "Unknown"
                  )}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        {isLoading && (
          <div className="flex flex-1 items-center justify-center">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Spinner className="h-5 w-5" />
              <span>Loading organization...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-destructive">Error: {error.message}</div>
          </div>
        )}

        {organization && (
          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
            <div className="w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
              <div className="space-y-6">
                <SettingsSection
                  title="General"
                  description="Basic organization settings."
                >
                  <Form {...generalForm}>
                    <form>
                      <div className="divide-y divide-border/70">
                        <FormField
                          control={generalForm.control}
                          name="name"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Name"
                              isDirty={Boolean(generalDirtyFields.name)}
                              isSaving={savingGeneralField === "name"}
                              onCancel={() => generalForm.resetField("name")}
                              onSave={() => saveGeneralField("name")}
                            >
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={generalForm.control}
                          name="code"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Code"
                              isDirty={Boolean(generalDirtyFields.code)}
                              isSaving={savingGeneralField === "code"}
                              onCancel={() => generalForm.resetField("code")}
                              onSave={() => saveGeneralField("code")}
                            >
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={generalForm.control}
                          name="plan"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Plan"
                              isDirty={Boolean(generalDirtyFields.plan)}
                              isSaving={savingGeneralField === "plan"}
                              onCancel={() => generalForm.resetField("plan")}
                              onSave={() => saveGeneralField("plan")}
                            >
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="standard">
                                    Standard
                                  </SelectItem>
                                  <SelectItem value="premium">
                                    Premium
                                  </SelectItem>
                                  <SelectItem value="enterprise">
                                    Enterprise
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={generalForm.control}
                          name="active"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Status"
                              isDirty={Boolean(generalDirtyFields.active)}
                              isSaving={savingGeneralField === "active"}
                              onCancel={() => generalForm.resetField("active")}
                              onSave={() => saveGeneralField("active")}
                            >
                              <Select
                                onValueChange={(value) =>
                                  field.onChange(value === "true")
                                }
                                value={field.value ? "true" : "false"}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="true">Active</SelectItem>
                                  <SelectItem value="false">
                                    Inactive
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={generalForm.control}
                          name="timezone"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Timezone"
                              isDirty={Boolean(generalDirtyFields.timezone)}
                              isSaving={savingGeneralField === "timezone"}
                              onCancel={() =>
                                generalForm.resetField("timezone")
                              }
                              onSave={() => saveGeneralField("timezone")}
                            >
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {TIMEZONES.map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                      {label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={generalForm.control}
                          name="logoUrl"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Logo URL"
                              isDirty={Boolean(generalDirtyFields.logoUrl)}
                              isSaving={savingGeneralField === "logoUrl"}
                              onCancel={() => generalForm.resetField("logoUrl")}
                              onSave={() => saveGeneralField("logoUrl")}
                            >
                              <FormControl>
                                <Input {...field} value={field.value || ""} />
                              </FormControl>
                            </EditableFieldRow>
                          )}
                        />
                      </div>
                    </form>
                  </Form>

                  <dl className="divide-y divide-border/70 border-t border-border/70">
                    <MetadataRow
                      label="Created"
                      value={formatDateTime(organization.createdAt)}
                    />
                    <MetadataRow
                      label="Last updated"
                      value={formatDateTime(organization.updatedAt)}
                    />
                    <MetadataRow
                      label="Organization ID"
                      value={organization.id}
                      mono
                    />
                  </dl>
                </SettingsSection>

                <SettingsSection
                  title="Mappedin"
                  description="Map credentials, default viewport, and levels."
                >
                  <Form {...mappedInForm}>
                    <form>
                      <div className="divide-y divide-border/70">
                        <FormField
                          control={mappedInForm.control}
                          name="mappedInMapId"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Map ID"
                              isDirty={Boolean(
                                mappedInDirtyFields.mappedInMapId,
                              )}
                              isSaving={savingMappedInField === "mappedInMapId"}
                              onCancel={() =>
                                mappedInForm.resetField("mappedInMapId")
                              }
                              onSave={() => saveMappedInField("mappedInMapId")}
                            >
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={mappedInForm.control}
                          name="mappedInClientId"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Client ID"
                              isDirty={Boolean(
                                mappedInDirtyFields.mappedInClientId,
                              )}
                              isSaving={
                                savingMappedInField === "mappedInClientId"
                              }
                              onCancel={() =>
                                mappedInForm.resetField("mappedInClientId")
                              }
                              onSave={() =>
                                saveMappedInField("mappedInClientId")
                              }
                            >
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </EditableFieldRow>
                          )}
                        />
                        <FormField
                          control={mappedInForm.control}
                          name="mappedInClientSecret"
                          render={({ field }) => (
                            <EditableFieldRow
                              label="Client Secret"
                              isDirty={Boolean(
                                mappedInDirtyFields.mappedInClientSecret,
                              )}
                              isSaving={
                                savingMappedInField === "mappedInClientSecret"
                              }
                              isSaveDisabled={isMappedInFieldSaveDisabled(
                                "mappedInClientSecret",
                                mappedInValues,
                              )}
                              onCancel={() =>
                                mappedInForm.resetField("mappedInClientSecret")
                              }
                              onSave={() =>
                                saveMappedInField("mappedInClientSecret")
                              }
                            >
                              <FormControl>
                                <Input
                                  type="password"
                                  placeholder="••••••••••••••••••••••••••••••••"
                                  {...field}
                                />
                              </FormControl>
                            </EditableFieldRow>
                          )}
                        />
                        {(
                          [
                            ["mapDefaultBearing", "Default bearing"],
                            ["mapDefaultZoom", "Default zoom"],
                            ["mapDefaultPitch", "Default pitch"],
                            ["mapMinZoom", "Min zoom"],
                          ] as const
                        ).map(([name, label]) => (
                          <FormField
                            key={name}
                            control={mappedInForm.control}
                            name={name}
                            render={({ field }) => (
                              <EditableFieldRow
                                label={label}
                                isDirty={Boolean(mappedInDirtyFields[name])}
                                isSaving={savingMappedInField === name}
                                isSaveDisabled={isMappedInFieldSaveDisabled(
                                  name,
                                  mappedInValues,
                                )}
                                onCancel={() => mappedInForm.resetField(name)}
                                onSave={() => saveMappedInField(name)}
                              >
                                <FormControl>
                                  <Input type="number" step="any" {...field} />
                                </FormControl>
                              </EditableFieldRow>
                            )}
                          />
                        ))}
                      </div>
                    </form>
                  </Form>

                  <div className="border-t border-border/70 px-6 pb-6">
                    <LevelsSection
                      tenantId={organization.id}
                      levels={organization.levels ?? []}
                      onChange={setPendingLevels}
                    />
                    {pendingLevels && (
                      <div className="mt-4 flex justify-end">
                        <FieldActions
                          isDirty
                          isSaving={isSavingLevels}
                          onCancel={() => setPendingLevels(null)}
                          onSave={saveLevels}
                        />
                      </div>
                    )}
                  </div>
                </SettingsSection>
              </div>
            </div>
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
