"use client";

import { CreateEquipmentForm } from "@/components/equipment/create-equipment-form";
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
import { useHasPermission } from "@/hooks/use-auth-access";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function NewEquipmentPage() {
  const router = useRouter();
  const canWrite = useHasPermission("equipment.write");

  useEffect(() => {
    if (!canWrite) router.replace("/equipment");
  }, [canWrite, router]);

  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const equipmentTypeId = searchParams.get("equipmentTypeId");
  const departmentId = searchParams.get("departmentId");
  const coordinates = searchParams.get("coordinates");
  const levelId = searchParams.get("levelId");

  const breadcrumb =
    from === "map"
      ? { href: "/map", label: "Map" }
      : { href: "/equipment", label: "Equipment" };

  if (!canWrite) return null;

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Create Equipment</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Create New Equipment
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Fill in the details below to create a new equipment item
            </p>
          </div>

          <CreateEquipmentForm
            prefillData={{
              equipmentTypeId: equipmentTypeId || undefined,
              departmentId: departmentId || undefined,
              coordinates: coordinates || undefined,
              levelId: levelId || undefined,
            }}
          />
        </div>
      </div>
    </PageShell>
  );
}
