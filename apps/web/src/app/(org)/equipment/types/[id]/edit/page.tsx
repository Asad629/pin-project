"use client";

import { EquipmentTypeForm } from "@/components/equipment/equipment-types/equipment-type-form";
import {
  useEquipmentTypeDetails,
  useUpdateEquipmentType,
} from "@/components/equipment/hooks/use-equipment";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { CreateEquipmentTypeFormData } from "@/lib/schemas";
import { AlertTriangle, Package } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

export default function EditEquipmentTypePage({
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

  const { data: equipmentType, isLoading, error } = useEquipmentTypeDetails(id);
  const updateEquipmentType = useUpdateEquipmentType();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateEquipmentTypeFormData) => {
    await updateEquipmentType.mutateAsync({ id, data });
    router.replace(`/equipment/types/${id}`);
  };

  const handleCancel = () => {
    router.replace(`/equipment/types/${id}`);
  };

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
                  <BreadcrumbLink asChild>
                    <Link href={`/equipment/types/${id}`}>
                      {equipmentType.name}
                    </Link>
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

      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner className="h-8 w-8" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mb-3 text-muted-foreground/70" />
            <p className="text-lg font-medium">Failed to load equipment type</p>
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
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Edit Equipment Type</CardTitle>
              </CardHeader>
              <CardContent>
                <EquipmentTypeForm
                  defaultValues={{
                    name: equipmentType.name,
                    description: equipmentType.description || "",
                    color: equipmentType.color || "",
                    icon: equipmentType.icon || "",
                  }}
                  onSubmit={handleSubmit}
                  onCancel={handleCancel}
                  isSubmitting={updateEquipmentType.isPending}
                  submitLabel="Save Changes"
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </PageShell>
  );
}
