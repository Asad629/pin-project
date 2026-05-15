"use client";

import { useCreateManufacturer } from "@/components/equipment/hooks/use-equipment";
import { ManufacturerForm } from "@/components/equipment/manufacturers/manufacturer-form";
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
import type { CreateManufacturerFormData } from "@/lib/schemas";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NewManufacturerPage() {
  const router = useRouter();
  const canWrite = useHasPermission("equipment.write");

  useEffect(() => {
    if (!canWrite) router.replace("/equipment");
  }, [canWrite, router]);

  const createManufacturer = useCreateManufacturer();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateManufacturerFormData) => {
    await createManufacturer.mutateAsync(data);
    router.push("/equipment?tab=manufacturers");
  };

  const handleCancel = () => {
    router.push("/equipment?tab=manufacturers");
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
                <Link href="/equipment?tab=manufacturers">Manufacturers</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Add Manufacturer</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Add Manufacturer</CardTitle>
            </CardHeader>
            <CardContent>
              <ManufacturerForm
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isSubmitting={createManufacturer.isPending}
                submitLabel="Create"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
