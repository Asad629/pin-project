"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  useTenantSettings,
  useUpdateTenantSettings,
} from "@/components/settings/hooks/use-tenant-settings";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useHasPermission } from "@/hooks/use-auth-access";
import Colors from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { Department } from "@pin/contracts/entities";
import { Check } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type SettingsRowProps = {
  title: string;
  description: string;
  titleAction?: React.ReactNode;
  children: React.ReactNode;
};

function SettingsSection({ children }: { children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface-raised shadow-[var(--shadow-sm)]">
      <div className="divide-y divide-border/70">{children}</div>
    </section>
  );
}

function SettingsRow({
  title,
  description,
  titleAction,
  children,
}: SettingsRowProps) {
  return (
    <div className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,320px)] md:items-center">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
          {titleAction}
        </div>
        <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="w-full md:flex md:justify-end">{children}</div>
    </div>
  );
}

function DepartmentOption({ department }: { department: Department }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: department.color || Colors.gray.dark }}
      >
        {department.icon ? (
          <Image
            src={department.icon}
            alt=""
            width={10}
            height={10}
            className="h-2.5 w-2.5"
            style={{ filter: "brightness(0) invert(1)" }}
            unoptimized
          />
        ) : null}
      </div>
      <span className="truncate">{department.name}</span>
    </div>
  );
}

function SettingsLoadingRows() {
  return (
    <div className="space-y-4 px-5 py-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-4/5" />
    </div>
  );
}

function formatDispatchPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalizedDigits =
    digits.length > 10 && digits.startsWith("1") ? digits.slice(1) : digits;
  const limitedDigits = normalizedDigits.slice(0, 10);

  if (limitedDigits.length <= 3) return limitedDigits;
  if (limitedDigits.length <= 6) {
    return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3)}`;
  }

  return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
}

export default function OrganizationSettingsPage() {
  const router = useRouter();
  const canWriteSettings = useHasPermission("settings.write");
  const { data: settings, isLoading: settingsLoading } = useTenantSettings();
  const { data: departments = [], isLoading: departmentsLoading } =
    useDepartments();
  const updateSettings = useUpdateTenantSettings();

  useEffect(() => {
    if (!canWriteSettings) router.replace("/settings");
  }, [canWriteSettings, router]);

  const serverEnabled = settings?.showDispatchCallOption ?? false;
  const serverPhone = formatDispatchPhoneNumber(
    settings?.dispatchPhoneNumber ?? "",
  );
  const [localEnabled, setLocalEnabled] = useState<boolean | null>(null);
  const [localPhone, setLocalPhone] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const dispatchEnabled = dirty
    ? (localEnabled ?? serverEnabled)
    : serverEnabled;
  const dispatchPhone = dirty ? (localPhone ?? serverPhone) : serverPhone;
  const canSaveDispatch = dispatchEnabled
    ? dispatchPhone.trim().length > 0
    : true;
  const dispatchPhoneDigits = dispatchPhone.replace(/\D/g, "");
  const hasCompleteDispatchPhone =
    !dispatchEnabled || dispatchPhoneDigits.length === 10;
  const hasDispatchChanges =
    dirty &&
    (dispatchEnabled !== serverEnabled || dispatchPhone.trim() !== serverPhone);
  const defaultQrDepartmentId = settings?.defaultQrDepartmentId ?? null;
  const selectedDepartment = defaultQrDepartmentId
    ? (departments.find((dept) => dept.id === defaultQrDepartmentId) ?? null)
    : null;

  function handleDepartmentChange(value: string) {
    updateSettings.mutate({
      defaultQrDepartmentId: value === "none" ? null : value,
    });
  }

  function handleSaveDispatch() {
    const phone = formatDispatchPhoneNumber(dispatchPhone).trim() || null;

    updateSettings.mutate(
      {
        showDispatchCallOption: dispatchEnabled && !!phone,
        dispatchPhoneNumber: dispatchEnabled ? phone : null,
      },
      {
        onSuccess: () => {
          setLocalEnabled(null);
          setLocalPhone(null);
          setDirty(false);
        },
      },
    );
  }

  function handleResetDispatch() {
    setLocalEnabled(null);
    setLocalPhone(null);
    setDirty(false);
  }

  if (!canWriteSettings) return null;

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <span>Settings</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Organization Settings</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-6 py-6">
          <SettingsSection>
            {settingsLoading ? (
              <SettingsLoadingRows />
            ) : (
              <>
                <SettingsRow
                  title="QR code submissions"
                  description="Set the team assigned to pins submitted from QR codes."
                >
                  <Select
                    value={settings?.defaultQrDepartmentId || "none"}
                    onValueChange={handleDepartmentChange}
                    disabled={updateSettings.isPending || departmentsLoading}
                  >
                    <SelectTrigger className="h-10 w-full md:w-[260px]">
                      <SelectValue placeholder="Select a team">
                        {selectedDepartment ? (
                          <DepartmentOption department={selectedDepartment} />
                        ) : (
                          <span className="text-muted-foreground">
                            No default team
                          </span>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        <span className="text-muted-foreground">
                          No default team
                        </span>
                      </SelectItem>
                      {departments.map((department) => (
                        <SelectItem key={department.id} value={department.id}>
                          <DepartmentOption department={department} />
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </SettingsRow>

                <SettingsRow
                  title="Dispatch call"
                  description="Show a call button in the mobile app with the dispatch number."
                  titleAction={
                    <Switch
                      size="sm"
                      checked={dispatchEnabled}
                      onCheckedChange={(checked) => {
                        setLocalEnabled(checked);
                        if (!dirty) setLocalPhone(dispatchPhone);
                        setDirty(true);
                      }}
                      disabled={updateSettings.isPending}
                      aria-label="Toggle dispatch call"
                    />
                  }
                >
                  <div className="space-y-2 md:w-[260px]">
                    <Input
                      type="tel"
                      inputMode="tel"
                      placeholder="(555) 000-0000"
                      value={dispatchPhone}
                      disabled={!dispatchEnabled || updateSettings.isPending}
                      onChange={(event) => {
                        if (!dirty) setLocalEnabled(dispatchEnabled);
                        setLocalPhone(
                          formatDispatchPhoneNumber(event.target.value),
                        );
                        setDirty(true);
                      }}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" &&
                          hasDispatchChanges &&
                          canSaveDispatch &&
                          hasCompleteDispatchPhone
                        ) {
                          handleSaveDispatch();
                        }
                      }}
                      aria-label="Dispatch phone number"
                      className={cn(
                        !dispatchEnabled && "opacity-60 saturate-75",
                      )}
                    />
                    {!canSaveDispatch ? (
                      <p className="text-xs text-destructive">
                        Add a phone number before enabling dispatch.
                      </p>
                    ) : null}
                    {canSaveDispatch && !hasCompleteDispatchPhone ? (
                      <p className="text-xs text-destructive">
                        Enter a 10 digit phone number.
                      </p>
                    ) : null}

                    {hasDispatchChanges ? (
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleResetDispatch}
                          disabled={updateSettings.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveDispatch}
                          disabled={
                            updateSettings.isPending ||
                            !canSaveDispatch ||
                            !hasCompleteDispatchPhone
                          }
                        >
                          {updateSettings.isPending ? (
                            <Spinner className="h-3.5 w-3.5" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Save
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </SettingsRow>
              </>
            )}
          </SettingsSection>
        </div>
      </div>
    </PageShell>
  );
}
