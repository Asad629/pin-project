"use client";

import { InventoryInfoTab } from "@/components/inventory/details/inventory-info-tab";
import { InventoryPinsTab } from "@/components/inventory/details/inventory-pins-tab";
import { useInventoryDetails } from "@/components/inventory/hooks/use-inventory-details";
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
import { LoadingBar } from "@/components/ui/loading-bar";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Edit3,
  MoreVertical,
  Package,
  Plus,
  ScrollText,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";

export default function InventoryDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const canWriteInventory = useHasPermission("inventory.write");
  const canWritePins = useHasPermission("pins.write");
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromMap = searchParams.get("from") === "map";

  const {
    inventory,
    isLoading,
    isFetching,
    error,
    updateInventory,
    isUpdatingInventory,
    updateMedia,
    isUpdatingMedia,
  } = useInventoryDetails(id);

  const [activeTab, setActiveTab] = useState("info");
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );

  const pinsCount = inventory?.pinsCount ?? 0;
  const allMediaItems = inventory?.media || [];

  return (
    <PageShell>
      <PageHeader>
        <LoadingBar show={isFetching && !isLoading} />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={fromMap ? "/map" : "/inventory"}>
                  {fromMap ? "Map" : "Inventory"}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {inventory && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="max-w-50 truncate">
                    {inventory.name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
        {inventory && (
          <div className="ml-auto flex items-center gap-2">
            {canWriteInventory && (
              <Link
                href={`/inventory/${inventory.id}/edit`}
                className={headerButtonStyles()}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Link>
            )}
            {canWritePins && (
              <Link
                href={`/pins/new?from=inventory&inventoryId=${inventory.id}`}
                className={headerButtonStyles("green")}
              >
                <Plus className="h-3.5 w-3.5" />
                Create Pin
              </Link>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <HeaderButton iconOnly aria-label="Open inventory actions">
                  <MoreVertical className="h-4 w-4" />
                </HeaderButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => router.push(`/inventory/${inventory.id}/logs`)}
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
            <p className="text-lg font-medium">Failed to load inventory</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
        ) : !inventory ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Package className="h-12 w-12 mb-3 text-muted-foreground/70" />
            <p className="text-lg font-medium">Inventory not found</p>
          </div>
        ) : (
          <>
            <div className="bg-surface border-b px-4">
              <div className="flex items-center gap-4 py-4">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 bg-green-600">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-lg font-semibold tracking-tight text-heading truncate">
                    {inventory.name}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {inventory.category?.name || "Inventory"}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                {[
                  { id: "info", label: "Info" },
                  { id: "notes", label: "Notes" },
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
                  <InventoryInfoTab
                    inventory={inventory}
                    allMediaItems={allMediaItems}
                    onMediaClick={setSelectedImageIndex}
                    updateInventory={updateInventory}
                    isUpdatingInventory={isUpdatingInventory}
                    updateMedia={updateMedia}
                    isUpdatingMedia={isUpdatingMedia}
                  />
                </div>
              </div>
            )}

            {activeTab === "notes" && (
              <div className="flex-1 flex flex-col min-h-0">
                <EntityNotesTab
                  entityType="inventory"
                  entityId={inventory.id}
                />
              </div>
            )}

            {activeTab === "pins" && (
              <div className="flex-1 overflow-y-auto p-4">
                <InventoryPinsTab inventoryId={inventory.id} />
              </div>
            )}
          </>
        )}
      </div>

      <MediaViewer
        open={selectedImageIndex !== null}
        onOpenChange={(open) => !open && setSelectedImageIndex(null)}
        mediaItems={allMediaItems}
        selectedIndex={selectedImageIndex}
        onIndexChange={setSelectedImageIndex}
      />
    </PageShell>
  );
}
