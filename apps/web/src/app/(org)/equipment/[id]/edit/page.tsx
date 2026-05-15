"use client";

import { EditEquipmentForm } from "@/components/equipment/edit-equipment-form";
import { useEquipmentDetails } from "@/components/equipment/hooks/use-equipment-details";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

export default function EditEquipmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canWrite = useHasPermission("equipment.write");
  const { id } = use(params);

  useEffect(() => {
    if (!canWrite) router.replace("/equipment");
  }, [canWrite, router]);

  const { equipment, isLoading, error } = useEquipmentDetails(id);

  if (!canWrite) return null;

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/equipment">Equipment</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {equipment && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/equipment/${id}`}>{equipment.name}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Edit Equipment
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Update equipment details
            </p>
          </div>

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
              <AlertTriangle className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Equipment not found</p>
            </div>
          ) : (
            <EditEquipmentForm equipment={equipment} />
          )}
        </div>
      </div>
    </PageShell>
  );
}
