"use client";

import { ChangeConditionDialog } from "@/components/equipment/details/change-condition-dialog";
import { EquipmentInfoTab } from "@/components/equipment/details/equipment-info-tab";
import { EquipmentInventoryTab } from "@/components/equipment/details/equipment-inventory-tab";
import { EquipmentPinsTab } from "@/components/equipment/details/equipment-pins-tab";
import { useEquipmentDetails } from "@/components/equipment/hooks/use-equipment-details";
import { useEquipmentInventory } from "@/components/equipment/hooks/use-equipment-inventory";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  HeaderButton,
  headerButtonStyles,
} from "@/components/shared/header-button";
import { MediaViewer } from "@/components/shared/media/media-viewer";
import { EntityNotesTab } from "@/components/shared/notes/entity-notes-tab";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import { useHasPermission } from "@/hooks/use-auth-access";
import Colors from "@/lib/colors";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Edit3,
  MoreVertical,
  Plus,
  ScrollText,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";

export default function EquipmentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const canWriteEquipment = useHasPermission("equipment.write");
  const canWritePins = useHasPermission("pins.write");
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromMap = searchParams.get("from") === "map";

  const {
    equipment,
    isLoading,
    error,
    updateEquipment,
    isUpdatingEquipment,
    updateCondition,
    isUpdatingCondition,
    updateMedia,
    isUpdatingMedia,
  } = useEquipmentDetails(id);

  const { showAlert } = useAlert();
  const [activeTab, setActiveTab] = useState("info");
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );
  const [conditionDialogOpen, setConditionDialogOpen] = useState(false);

  const handleConditionUpdate = async (data: {
    condition: string;
    notes?: string;
  }) => {
    try {
      await updateCondition(data as Parameters<typeof updateCondition>[0]);
      showAlert("Condition updated successfully", "default");
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to update condition",
        "destructive",
      );
      throw error;
    }
  };

  const pinsCount = equipment?.pinsCount ?? 0;
  const { data: inventoryData } = useEquipmentInventory(id);
  const partsCount = inventoryData?.meta?.totalCount ?? 0;
  const allMediaItems = equipment?.media || [];

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={fromMap ? "/map" : "/equipment"}>
                  {fromMap ? "Map" : "Equipment"}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {equipment && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="max-w-50 truncate">
                    {equipment.name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
        {equipment && (
          <div className="ml-auto flex items-center gap-2">
            {canWritePins && (
              <Link
                href={`/pins/new?from=equipment&equipmentId=${equipment.id}`}
                className={headerButtonStyles("orange")}
              >
                <Plus className="h-3.5 w-3.5" />
                Create Pin
              </Link>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <HeaderButton iconOnly>
                  <MoreVertical className="h-4 w-4" />
                </HeaderButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {canWriteEquipment && (
                  <DropdownMenuItem
                    onClick={() =>
                      router.push(`/equipment/${equipment.id}/edit`)
                    }
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => router.push(`/equipment/${equipment.id}/logs`)}
                >
                  <ScrollText className="h-4 w-4 mr-2" />
                  View Logs
                </DropdownMenuItem>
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
            <p className="text-lg font-medium">Failed to load equipment</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
        ) : !equipment ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Wrench className="h-12 w-12 mb-3 text-muted-foreground/70" />
            <p className="text-lg font-medium">Equipment not found</p>
          </div>
        ) : (
          <>
            <div className="bg-surface border-b px-4">
              <div className="flex items-center gap-4 py-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor:
                      equipment.equipmentType?.color || Colors.orange.medium,
                  }}
                >
                  {equipment.equipmentType?.icon ? (
                    <Image
                      src={equipment.equipmentType.icon}
                      alt={equipment.equipmentType.name}
                      width={28}
                      height={28}
                      style={{ filter: "brightness(0) invert(1)" }}
                      unoptimized
                    />
                  ) : (
                    <Wrench className="w-6 h-6 text-white" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
                    {equipment.name}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {equipment.equipmentType?.name || "Equipment"}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                {[
                  { id: "info", label: "Info" },
                  { id: "notes", label: "Notes" },
                  { id: "parts", label: "Parts", count: partsCount },
                  { id: "pins", label: "Pins", count: pinsCount },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                      activeTab === tab.id
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab.label}
                    {tab.count !== undefined && tab.count > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-muted text-xs">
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
                  <EquipmentInfoTab
                    equipment={equipment}
                    allMediaItems={allMediaItems}
                    onMediaClick={setSelectedImageIndex}
                    updateEquipment={updateEquipment}
                    isUpdatingEquipment={isUpdatingEquipment}
                    updateMedia={updateMedia}
                    isUpdatingMedia={isUpdatingMedia}
                    onConditionClick={() => setConditionDialogOpen(true)}
                  />
                </div>
              </div>
            )}

            {activeTab === "notes" && (
              <div className="flex-1 flex flex-col min-h-0">
                <EntityNotesTab
                  entityType="equipment"
                  entityId={equipment.id}
                />
              </div>
            )}

            {activeTab === "parts" && (
              <div className="flex-1 overflow-y-auto p-4">
                <EquipmentInventoryTab equipmentId={equipment.id} />
              </div>
            )}

            {activeTab === "pins" && (
              <div className="flex-1 overflow-y-auto p-4">
                <EquipmentPinsTab equipmentId={equipment.id} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Media Viewer */}
      <MediaViewer
        open={selectedImageIndex !== null}
        onOpenChange={(open) => !open && setSelectedImageIndex(null)}
        mediaItems={allMediaItems}
        selectedIndex={selectedImageIndex}
        onIndexChange={setSelectedImageIndex}
      />

      {/* Condition Dialog */}
      {equipment && (
        <ChangeConditionDialog
          open={conditionDialogOpen}
          onOpenChange={setConditionDialogOpen}
          currentCondition={equipment.condition || "GOOD"}
          onSubmit={handleConditionUpdate}
          isSubmitting={isUpdatingCondition}
        />
      )}
    </PageShell>
  );
}
