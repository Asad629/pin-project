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
import { Spinner } from "@/components/ui/spinner";
import type { Tenant } from "@pin/contracts/entities";
import type {
  TenantLevelRequest,
  UpdateTenantRequest,
} from "@pin/contracts/tenants";
import { useCallback, useState } from "react";
import { useUpdateOrganization } from "../../hooks/use-organizations";
import { LevelsSection } from "../LevelsSection";

interface EditLevelsDialogProps {
  open: boolean;
  onClose: () => void;
  organization: Tenant;
}

export function EditLevelsDialog({
  open,
  onClose,
  organization,
}: EditLevelsDialogProps) {
  const [pendingLevels, setPendingLevels] = useState<
    TenantLevelRequest[] | null
  >(null);
  const updateOrganization = useUpdateOrganization();

  const handleSubmit = async () => {
    if (!pendingLevels) return;

    const request: UpdateTenantRequest = {
      levels: pendingLevels,
    };

    await updateOrganization.mutateAsync({
      id: organization.id,
      data: request,
    });

    setPendingLevels(null);
    onClose();
  };

  const handleLevelsChange = useCallback(
    (levels: TenantLevelRequest[] | null) => {
      setPendingLevels(levels);
    },
    [],
  );

  const handleClose = () => {
    setPendingLevels(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl w-[90vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Levels</DialogTitle>
          <DialogDescription>
            Manage map levels for {organization.name}
          </DialogDescription>
        </DialogHeader>

        <LevelsSection
          tenantId={organization.id}
          levels={organization.levels ?? []}
          onChange={handleLevelsChange}
        />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={updateOrganization.isPending || !pendingLevels}
          >
            {updateOrganization.isPending && <Spinner className="mr-2" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
