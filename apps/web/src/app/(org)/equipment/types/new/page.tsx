"use client";

import { EquipmentTypeForm } from "@/components/equipment/equipment-types/equipment-type-form";
import { useCreateEquipmentType } from "@/components/equipment/hooks/use-equipment";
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
import { useHasPermission } from "@/hooks/use-auth-access";
import type { CreateEquipmentTypeFormData } from "@/lib/schemas";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NewEquipmentTypePage() {
  const router = useRouter();
  const canWrite = useHasPermission("equipment.write");

  useEffect(() => {
    if (!canWrite) router.replace("/equipment");
  }, [canWrite, router]);

  const createEquipmentType = useCreateEquipmentType();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateEquipmentTypeFormData) => {
    await createEquipmentType.mutateAsync(data);
    router.push("/equipment?tab=types");
  };

  const handleCancel = () => {
    router.push("/equipment?tab=types");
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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Add Equipment Type</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Add Equipment Type</CardTitle>
            </CardHeader>
            <CardContent>
              <EquipmentTypeForm
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isSubmitting={createEquipmentType.isPending}
                submitLabel="Create"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
