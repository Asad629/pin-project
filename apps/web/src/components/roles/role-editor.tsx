"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PERMISSION_GROUPS } from "@/lib/constants/permissions";
import type { UserRole } from "@pin/contracts/entities";
import type {
  PermissionAction,
  RoleDefaultOwnership,
  RoleScope,
} from "@pin/contracts/roles";
import { AlertTriangle, Bell, Globe, User, Users } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

export interface RoleFormValues {
  name: string;
  description: string;
  scope: RoleScope;
  defaultOwnership: RoleDefaultOwnership;
  permissions: PermissionAction[];
  notifyDepartmentPins: boolean;
}

interface RoleEditorProps {
  defaultValues?: UserRole;
  onSubmit: (values: RoleFormValues) => void;
  onCancel?: () => void;
  isLocked?: boolean;
  isLoading?: boolean;
}

export function RoleEditor({
  defaultValues,
  onSubmit,
  onCancel,
  isLocked = false,
  isLoading = false,
}: RoleEditorProps) {
  const [name, setName] = useState(defaultValues?.name ?? "");
  const [description, setDescription] = useState(
    defaultValues?.description ?? "",
  );
  const [scope, setScope] = useState<RoleScope>(
    defaultValues?.scope ?? "TEAMS",
  );
  const [defaultOwnership, setDefaultOwnership] =
    useState<RoleDefaultOwnership>(
      defaultValues?.defaultOwnership ?? "assigned",
    );
  const [permissions, setPermissions] = useState<PermissionAction[]>(
    defaultValues?.permissions ?? [],
  );
  const [notifyDepartmentPins, setNotifyDepartmentPins] = useState<boolean>(
    defaultValues?.notifyDepartmentPins ?? false,
  );
  const [errors, setErrors] = useState<{ name?: string }>({});

  const hasChanges = useMemo(() => {
    if (!defaultValues) return name.trim().length > 0;
    const sortedCurrent = [...permissions].sort();
    const sortedDefault = [...(defaultValues.permissions ?? [])].sort();
    return (
      name.trim() !== (defaultValues.name ?? "") ||
      description.trim() !== (defaultValues.description ?? "") ||
      scope !== (defaultValues.scope ?? "TEAMS") ||
      defaultOwnership !== (defaultValues.defaultOwnership ?? "assigned") ||
      notifyDepartmentPins !== (defaultValues.notifyDepartmentPins ?? false) ||
      sortedCurrent.length !== sortedDefault.length ||
      sortedCurrent.some((p, i) => p !== sortedDefault[i])
    );
  }, [
    name,
    description,
    scope,
    defaultOwnership,
    permissions,
    notifyDepartmentPins,
    defaultValues,
  ]);

  const togglePermission = useCallback((key: PermissionAction) => {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key],
    );
  }, []);

  const toggleGroup = useCallback(
    (groupPermissions: { key: PermissionAction }[]) => {
      const keys = groupPermissions.map((p) => p.key);
      const allSelected = keys.every((k) => permissions.includes(k));
      if (allSelected) {
        setPermissions((prev) => prev.filter((p) => !keys.includes(p)));
      } else {
        setPermissions((prev) => [...new Set([...prev, ...keys])]);
      }
    },
    [permissions],
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrors({ name: "Role name is required" });
      return;
    }
    setErrors({});
    onSubmit({
      name: trimmedName,
      description: description.trim(),
      scope,
      defaultOwnership,
      permissions,
      notifyDepartmentPins,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isLocked && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-300">
            This is a system role and cannot be modified.
          </p>
        </div>
      )}

      <div className="bg-surface rounded-lg border p-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="role-name">Name</Label>
          <Input
            id="role-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Supervisor"
            disabled={isLocked}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="role-description">Description</Label>
          <Textarea
            id="role-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this role's purpose..."
            className="resize-none"
            disabled={isLocked}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="role-scope">Data Access Scope</Label>
          <Select
            value={scope}
            onValueChange={(val) => {
              const newScope = val as RoleScope;
              setScope(newScope);
              if (newScope === "OWN") {
                if (defaultOwnership === "team")
                  setDefaultOwnership("assigned");
                setNotifyDepartmentPins(false);
              }
            }}
            disabled={isLocked}
          >
            <SelectTrigger id="role-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="OWN">Own Items Only</SelectItem>
              <SelectItem value="TEAMS">Assigned Teams</SelectItem>
              <SelectItem value="ALL">All Teams</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="role-default-ownership">Default List View</Label>
          <Select
            value={defaultOwnership}
            onValueChange={(val) =>
              setDefaultOwnership(val as RoleDefaultOwnership)
            }
            disabled={isLocked}
          >
            <SelectTrigger id="role-default-ownership">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="assigned">My Pins</SelectItem>
              <SelectItem value="following">Following</SelectItem>
              {scope !== "OWN" && <SelectItem value="team">Team</SelectItem>}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Controls which items users see first when they open list pages
            (Pins, Map, etc.). &quot;My Pins&quot; shows their personal
            workload, &quot;Following&quot; shows items they opted in to track,
            and &quot;Team&quot; shows all items across their assigned
            departments.
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-lg border overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b bg-muted/30">
          {scope === "ALL" ? (
            <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
          ) : scope === "OWN" ? (
            <User className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
          ) : (
            <Users className="h-4 w-4 text-gray-600 dark:text-gray-400 shrink-0" />
          )}
          <h4 className="text-sm font-semibold text-foreground">
            {scope === "ALL"
              ? "All Teams"
              : scope === "OWN"
                ? "Own Items Only"
                : "Assigned Teams"}
          </h4>
        </div>
        <div className="px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {scope === "ALL"
              ? "Users with this role can view and access data across all teams in the organization, regardless of which teams they are assigned to. Team assignments determine notification preferences and default filters."
              : scope === "OWN"
                ? "Users with this role can only see pins they are personally assigned to, have created, or are following. They have no team-level data access — the Team view and unassigned pins are not available."
                : "Users with this role can only view and access data from the teams they are assigned to. Pins they create, follow, or are assigned to from other teams remain visible."}
          </p>
        </div>
      </div>

      {scope !== "OWN" && (
        <div className="bg-surface rounded-lg border overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b bg-muted/30">
            <Bell className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <h4 className="text-sm font-semibold text-foreground">
              Notifications
            </h4>
          </div>
          <div className="px-4 py-3">
            <label
              className={`flex items-start justify-between gap-4 ${
                isLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
              }`}
            >
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium text-foreground">
                  Receive team pin notifications
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  Users with this role receive notifications for pin activity in
                  their assigned teams — including overdue pins with no assignee
                  and general team activity. Notifications for pins they are
                  personally assigned to or following are unaffected.
                </p>
              </div>
              <Switch
                checked={notifyDepartmentPins}
                onCheckedChange={(checked) =>
                  !isLocked && setNotifyDepartmentPins(checked)
                }
                disabled={isLocked}
              />
            </label>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="px-1">
          <h3 className="text-sm font-semibold text-foreground">Permissions</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Select which actions users with this role can perform.
          </p>
        </div>

        {PERMISSION_GROUPS.map((group) => {
          const keys = group.permissions.map((p) => p.key);
          const allSelected = keys.every((k) => permissions.includes(k));
          const someSelected =
            !allSelected && keys.some((k) => permissions.includes(k));

          return (
            <div
              key={group.label}
              className="bg-surface rounded-lg border overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    {group.label}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {group.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => !isLocked && toggleGroup(group.permissions)}
                  disabled={isLocked}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {allSelected
                    ? "Deselect all"
                    : someSelected
                      ? "Select all"
                      : "Select all"}
                </button>
              </div>
              <div className="divide-y">
                {group.permissions.map((perm) => {
                  const isChecked = permissions.includes(perm.key);
                  return (
                    <label
                      key={perm.key}
                      className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
                        isChecked ? "bg-blue-500/5" : "hover:bg-muted/50"
                      } ${isLocked ? "cursor-not-allowed opacity-60" : ""}`}
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() =>
                          !isLocked && togglePermission(perm.key)
                        }
                        disabled={isLocked}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-foreground">
                          {perm.label}
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {perm.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!isLocked && (
        <div className="flex justify-end gap-3 pt-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading || !hasChanges}>
            {isLoading ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                <span>Saving</span>
              </span>
            ) : defaultValues ? (
              "Save Changes"
            ) : (
              "Create Role"
            )}
          </Button>
        </div>
      )}
    </form>
  );
}
