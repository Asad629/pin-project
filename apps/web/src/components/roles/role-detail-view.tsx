"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PERMISSION_GROUPS } from "@/lib/constants/permissions";
import { cn } from "@/lib/utils";
import type { UserRole } from "@pin/contracts/entities";
import type {
  PermissionAction,
  RoleDefaultOwnership,
  RoleScope,
  UpdateRoleRequest,
} from "@pin/contracts/roles";
import { Lock, Pencil } from "lucide-react";
import { useMemo, useState } from "react";

interface RoleDetailViewProps {
  role: UserRole;
  showHeader?: boolean;
  canEdit?: boolean;
  isSaving?: boolean;
  onSave?: (values: UpdateRoleRequest) => Promise<void>;
}

interface RoleDetailValues {
  name: string;
  description: string;
  scope: RoleScope;
  defaultOwnership: RoleDefaultOwnership;
  notifyDepartmentPins: boolean;
  permissions: PermissionAction[];
}

function toValues(role: UserRole): RoleDetailValues {
  return {
    name: role.name,
    description: role.description ?? "",
    scope: role.scope,
    defaultOwnership: role.defaultOwnership ?? "assigned",
    notifyDepartmentPins: role.notifyDepartmentPins ?? false,
    permissions: role.permissions ?? [],
  };
}

function normalize(values: RoleDetailValues) {
  return {
    ...values,
    name: values.name.trim(),
    description: values.description.trim(),
    permissions: [...values.permissions].sort(),
  };
}

function getScopeText(scope: RoleScope) {
  if (scope === "ALL") {
    return {
      label: "All teams",
      description:
        "Users with this role can view and access data across all teams in the organization, regardless of which teams they are assigned to. Team assignments determine notification preferences and default filters.",
    };
  }

  if (scope === "OWN") {
    return {
      label: "Own items only",
      description:
        "Users with this role can only see pins they are personally assigned to, have created, or are following. They have no team-level data access; the Team view and unassigned pins are not available.",
    };
  }

  return {
    label: "Assigned teams",
    description:
      "Users with this role can only view and access data from the teams they are assigned to. Pins they create, follow, or are assigned to from other teams remain visible.",
  };
}

function getDefaultViewText(defaultOwnership: RoleDefaultOwnership) {
  if (defaultOwnership === "team") {
    return {
      label: "Team",
      description:
        "When users with this role open list pages (Pins, Map, etc.), they see their team's items by default. This gives a broader view of work across assigned departments.",
    };
  }

  if (defaultOwnership === "following") {
    return {
      label: "Following",
      description:
        "When users with this role open list pages (Pins, Map, etc.), they see items they are following by default. This focuses on work they have opted in to track.",
    };
  }

  return {
    label: "My pins",
    description:
      "When users with this role open list pages (Pins, Map, etc.), they see only items assigned to them by default. This focuses on their personal workload.",
  };
}

function getNotificationText(scope: RoleScope, notifyDepartmentPins: boolean) {
  if (scope === "OWN") {
    return {
      label: "Not available",
      description:
        "Users with this role only receive notifications for pins they are personally assigned to or following.",
    };
  }

  if (notifyDepartmentPins) {
    return {
      label: "Enabled",
      description:
        "Users with this role receive notifications for pin activity in their assigned teams, including overdue pins with no assignee and general team activity. Notifications for pins they are personally assigned to or following are unaffected.",
    };
  }

  return {
    label: "Disabled",
    description:
      "Users with this role only receive notifications for pins they are personally assigned to or following.",
  };
}

function toneForScope(scope: RoleScope) {
  if (scope === "ALL") return "blue";
  if (scope === "OWN") return "orange";
  return "neutral";
}

function BadgeValue({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "blue" | "green" | "neutral" | "orange";
}) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "h-5 px-1.5 text-[10px]",
        tone === "blue" &&
          "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-300",
        tone === "green" &&
          "border-green-500/30 bg-green-500/15 text-green-700 dark:text-green-300",
        tone === "orange" &&
          "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-300",
        tone === "neutral" &&
          "border-gray-500/20 bg-gray-500/10 text-muted-foreground",
      )}
    >
      {children}
    </Badge>
  );
}

function AccessBadge({
  enabledCount,
  totalCount,
}: {
  enabledCount: number;
  totalCount: number;
}) {
  if (enabledCount === totalCount) {
    return <BadgeValue tone="green">Full access</BadgeValue>;
  }

  if (enabledCount > 0) {
    return <BadgeValue tone="orange">Partial access</BadgeValue>;
  }

  return <BadgeValue>No access</BadgeValue>;
}

function DetailSelect({
  value,
  onValueChange,
  disabled,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  disabled: boolean;
  tone: "blue" | "green" | "neutral" | "orange";
  children: React.ReactNode;
}) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger
        className={cn(
          "h-6 w-fit justify-start gap-1 rounded-none border-0 bg-transparent px-0 py-0 text-sm font-medium text-foreground shadow-none hover:text-heading focus-visible:ring-0 data-[size=default]:h-6 [&>svg]:ml-1 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:opacity-55",
          disabled && "opacity-70",
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}

function PermissionToggle({
  granted,
  disabled,
  onCheckedChange,
}: {
  granted: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Switch
      checked={granted}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={granted ? "Revoke permission" : "Grant permission"}
      className="data-[state=checked]:bg-foreground dark:data-[state=checked]:bg-foreground"
    />
  );
}

function SummaryRow({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-border/70 py-3 first:border-t-0 first:pt-0 last:pb-0">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1">
        {children}
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      </dd>
    </div>
  );
}

export function RoleDetailView({
  role,
  showHeader = true,
  canEdit = false,
  isSaving = false,
  onSave,
}: RoleDetailViewProps) {
  const editable = canEdit && !role.isLocked;
  const [values, setValues] = useState<RoleDetailValues>(() => toValues(role));
  const [baseline, setBaseline] = useState<RoleDetailValues>(() =>
    toValues(role),
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isEditingIdentity, setIsEditingIdentity] = useState(false);
  const [isEditingDetails, setIsEditingDetails] = useState(false);

  const permissionSet = useMemo(
    () => new Set(values.permissions),
    [values.permissions],
  );
  const scope = getScopeText(values.scope);
  const defaultView = getDefaultViewText(values.defaultOwnership);
  const notifications = getNotificationText(
    values.scope,
    values.notifyDepartmentPins,
  );
  const userCount = role.userCount ?? 0;
  const totalPermissionCount = PERMISSION_GROUPS.reduce(
    (count, group) => count + group.permissions.length,
    0,
  );
  const hasChanges =
    JSON.stringify(normalize(values)) !== JSON.stringify(normalize(baseline));
  const canSave = editable && hasChanges && values.name.trim().length > 0;

  function updateValues(next: Partial<RoleDetailValues>) {
    setSaveError(null);
    setValues((current) => ({ ...current, ...next }));
  }

  function handleScopeChange(scopeValue: RoleScope) {
    setSaveError(null);
    setValues((current) => ({
      ...current,
      scope: scopeValue,
      defaultOwnership:
        scopeValue === "OWN" && current.defaultOwnership === "team"
          ? "assigned"
          : current.defaultOwnership,
      notifyDepartmentPins:
        scopeValue === "OWN" ? false : current.notifyDepartmentPins,
    }));
  }

  function togglePermission(permission: PermissionAction) {
    if (!editable) return;
    setSaveError(null);
    setValues((current) => ({
      ...current,
      permissions: current.permissions.includes(permission)
        ? current.permissions.filter((item) => item !== permission)
        : [...current.permissions, permission],
    }));
  }

  async function handleSave() {
    if (!onSave || !canSave) return;

    const payload = normalize(values);
    try {
      await onSave(payload);
      setBaseline(values);
      setSaveError(null);
      setIsEditingIdentity(false);
      setIsEditingDetails(false);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Failed to save role",
      );
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        {showHeader && (
          <section className="rounded-lg border border-border bg-surface">
            <div className="border-b border-border/70 p-4">
              <div className="min-w-0">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    {isEditingIdentity ? (
                      <Input
                        value={values.name}
                        onChange={(event) =>
                          updateValues({ name: event.target.value })
                        }
                        className="h-8 border-0 bg-transparent px-0 text-lg font-semibold tracking-tight shadow-none focus-visible:ring-0"
                      />
                    ) : (
                      <h2 className="truncate text-lg font-semibold tracking-tight text-heading">
                        {values.name || role.name}
                      </h2>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {role.isLocked && (
                      <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                    {editable && isEditingIdentity ? (
                      <button
                        type="button"
                        className="inline-flex h-7 items-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        onClick={() => setIsEditingIdentity(false)}
                      >
                        Done
                      </button>
                    ) : editable ? (
                      <button
                        type="button"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        onClick={() => setIsEditingIdentity(true)}
                        aria-label="Edit role name and description"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
                {isEditingIdentity ? (
                  <div>
                    <Textarea
                      value={values.description}
                      onChange={(event) =>
                        updateValues({ description: event.target.value })
                      }
                      placeholder="Add a role description..."
                      className="mt-1 min-h-16 resize-none border-0 bg-transparent px-0 text-sm leading-6 shadow-none focus-visible:ring-0"
                    />
                  </div>
                ) : values.description ? (
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {values.description}
                  </p>
                ) : null}
              </div>
            </div>

            <dl className="grid grid-cols-2 divide-x divide-border/70">
              <div className="p-4">
                <dt className="text-xs font-medium text-muted-foreground">
                  Users
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {userCount}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs font-medium text-muted-foreground">
                  Permissions
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {values.permissions.length}/{totalPermissionCount}
                </dd>
              </div>
            </dl>
          </section>
        )}

        <section className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">Details</h3>
            {editable && (
              <button
                type="button"
                className="inline-flex h-7 items-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={() => setIsEditingDetails((current) => !current)}
                aria-label={
                  isEditingDetails ? "Close details editor" : "Edit details"
                }
              >
                {isEditingDetails ? "Done" : <Pencil className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>
          <dl className="mt-4">
            <SummaryRow label="Data access" description={scope.description}>
              {isEditingDetails ? (
                <DetailSelect
                  value={values.scope}
                  onValueChange={(next) => handleScopeChange(next as RoleScope)}
                  disabled={!editable}
                  tone={toneForScope(values.scope)}
                >
                  <SelectItem value="OWN">Own items only</SelectItem>
                  <SelectItem value="TEAMS">Assigned teams</SelectItem>
                  <SelectItem value="ALL">All teams</SelectItem>
                </DetailSelect>
              ) : (
                <BadgeValue tone={toneForScope(values.scope)}>
                  {scope.label}
                </BadgeValue>
              )}
            </SummaryRow>
            <SummaryRow
              label="Default view"
              description={defaultView.description}
            >
              {isEditingDetails ? (
                <DetailSelect
                  value={values.defaultOwnership}
                  onValueChange={(next) =>
                    updateValues({
                      defaultOwnership: next as RoleDefaultOwnership,
                    })
                  }
                  disabled={!editable}
                  tone={values.defaultOwnership === "team" ? "blue" : "neutral"}
                >
                  <SelectItem value="assigned">My pins</SelectItem>
                  <SelectItem value="following">Following</SelectItem>
                  {values.scope !== "OWN" && (
                    <SelectItem value="team">Team</SelectItem>
                  )}
                </DetailSelect>
              ) : (
                <BadgeValue
                  tone={values.defaultOwnership === "team" ? "blue" : "neutral"}
                >
                  {defaultView.label}
                </BadgeValue>
              )}
            </SummaryRow>
            <SummaryRow
              label="Team notifications"
              description={notifications.description}
            >
              {isEditingDetails ? (
                <div className="flex items-center justify-between gap-3">
                  <BadgeValue
                    tone={values.notifyDepartmentPins ? "green" : "neutral"}
                  >
                    {notifications.label}
                  </BadgeValue>
                  <Switch
                    checked={values.notifyDepartmentPins}
                    onCheckedChange={(checked) =>
                      updateValues({ notifyDepartmentPins: checked })
                    }
                    disabled={!editable || values.scope === "OWN"}
                  />
                </div>
              ) : (
                <BadgeValue
                  tone={values.notifyDepartmentPins ? "green" : "neutral"}
                >
                  {notifications.label}
                </BadgeValue>
              )}
            </SummaryRow>
          </dl>
        </section>

        {editable && hasChanges && (
          <section className="rounded-lg border border-border bg-surface p-3">
            <p className="text-sm font-medium text-foreground">
              Unsaved changes
            </p>
            {saveError && (
              <p className="mt-1 text-xs text-destructive">{saveError}</p>
            )}
            <div className="mt-3 flex gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={!canSave || isSaving}
              >
                {isSaving && <Spinner className="h-3.5 w-3.5" />}
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setValues(baseline);
                  setSaveError(null);
                  setIsEditingIdentity(false);
                  setIsEditingDetails(false);
                }}
                disabled={isSaving}
              >
                Discard
              </Button>
            </div>
          </section>
        )}
      </aside>

      <section className="min-w-0">
        <div className="grid gap-3 2xl:grid-cols-2">
          {PERMISSION_GROUPS.map((group) => {
            const enabledCount = group.permissions.filter((permission) =>
              permissionSet.has(permission.key),
            ).length;

            return (
              <section
                key={group.label}
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >
                <div className="flex items-start justify-between gap-4 border-b border-border/70 px-4 py-3">
                  <div className="min-w-0">
                    <h4 className="text-sm font-medium text-foreground">
                      {group.label}
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {group.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <AccessBadge
                      enabledCount={enabledCount}
                      totalCount={group.permissions.length}
                    />
                  </div>
                </div>

                <div className="divide-y divide-border/70">
                  {group.permissions.map((permission) => {
                    const granted = permissionSet.has(permission.key);

                    return (
                      <div
                        key={permission.key}
                        className={cn(
                          "grid gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_32px] sm:items-center",
                          !granted && "bg-muted/20",
                        )}
                      >
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-sm font-medium",
                              granted
                                ? "text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {permission.label}
                          </p>
                          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                            {permission.description}
                          </p>
                        </div>
                        <div className="sm:flex sm:justify-end">
                          <PermissionToggle
                            granted={granted}
                            disabled={!editable}
                            onCheckedChange={() =>
                              togglePermission(permission.key)
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
