"use client";

import { EquipmentTypeInfoTab } from "@/components/equipment/equipment-types/equipment-type-info-tab";
import { EquipmentTypeRelatedEquipmentTab } from "@/components/equipment/equipment-types/equipment-type-related-equipment-tab";
import {
  useDeleteEquipmentType,
  useEquipmentByType,
  useEquipmentTypeDetails,
} from "@/components/equipment/hooks/use-equipment";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { HeaderButton } from "@/components/shared/header-button";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import Colors from "@/lib/colors";
import { cn } from "@/lib/utils";
import { AlertTriangle, Menu, Package, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { use, useState } from "react";

export default function EquipmentTypeDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);
  const { data: equipmentType, isLoading, error } = useEquipmentTypeDetails(id);
  const { data: equipmentData } = useEquipmentByType(id);
  const equipmentCount = equipmentData?.meta?.totalCount ?? 0;
  const deleteEquipmentType = useDeleteEquipmentType();
  const [activeTab, setActiveTab] = useQueryState(
    "tab",
    parseAsStringLiteral(["info", "equipment"] as const).withDefault("info"),
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const canWriteEquipment = useHasPermission("equipment.write");

  const handleEdit = () => {
    router.push(`/equipment/types/${id}/edit`);
  };

  const handleDelete = async () => {
    if (!equipmentType) return;
    await deleteEquipmentType.mutateAsync(equipmentType.id);
    setIsDeleteOpen(false);
    router.push("/equipment?tab=types");
  };

  return (
    <>
      <PageShell>
        <PageHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/equipment">Equipment</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/equipment?tab=types">Equipment Types</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {equipmentType && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-50 truncate">
                      {equipmentType.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {equipmentType && (
            <div className="ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <HeaderButton>
                    <Menu className="h-3.5 w-3.5" />
                    <span>Menu</span>
                  </HeaderButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  {canWriteEquipment && (
                    <DropdownMenuItem onClick={handleEdit}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                  )}
                  {canWriteEquipment && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setIsDeleteOpen(true)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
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
              <p className="text-lg font-medium">
                Failed to load equipment type
              </p>
              <p className="text-sm">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
          ) : !equipmentType ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <Package className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Equipment type not found</p>
            </div>
          ) : (
            <>
              <div className="bg-surface border-b px-4">
                <div className="flex items-center gap-4 py-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: equipmentType.color || Colors.gray.dark,
                    }}
                  >
                    {equipmentType.icon && (
                      <Image
                        src={equipmentType.icon}
                        alt={equipmentType.name}
                        width={24}
                        height={24}
                        className="w-6 h-6 object-contain"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
                      {equipmentType.name}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      Equipment Type
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {(
                    [
                      { id: "info", label: "Info", count: undefined },
                      {
                        id: "equipment",
                        label: "Equipment",
                        count: equipmentCount,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                        activeTab === tab.id
                          ? "border-foreground text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {tab.label}
                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-muted text-xs font-medium text-foreground">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === "info" && (
                <div className="overflow-y-auto flex-1 p-4 pt-10 pb-16">
                  <div className="max-w-2xl mx-auto space-y-4">
                    <EquipmentTypeInfoTab equipmentType={equipmentType} />
                  </div>
                </div>
              )}

              {activeTab === "equipment" && (
                <div className="flex-1 overflow-y-auto p-4">
                  <EquipmentTypeRelatedEquipmentTab
                    equipmentTypeId={equipmentType.id}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </PageShell>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Equipment Type</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {equipmentType?.name}? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteEquipmentType.isPending}
            >
              {deleteEquipmentType.isPending ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner className="h-4 w-4" />
                  <span>Deleting</span>
                </span>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
