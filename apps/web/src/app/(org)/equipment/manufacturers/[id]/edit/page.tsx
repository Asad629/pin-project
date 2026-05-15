"use client";

import {
  useManufacturerDetails,
  useUpdateManufacturer,
} from "@/components/equipment/hooks/use-equipment";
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
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { CreateManufacturerFormData } from "@/lib/schemas";
import { AlertTriangle, Building2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

export default function EditManufacturerPage({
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

  const { data: manufacturer, isLoading, error } = useManufacturerDetails(id);
  const updateManufacturer = useUpdateManufacturer();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateManufacturerFormData) => {
    await updateManufacturer.mutateAsync({ id, data });
    router.replace(`/equipment/manufacturers/${id}`);
  };

  const handleCancel = () => {
    router.replace(`/equipment/manufacturers/${id}`);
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
            {manufacturer && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/equipment/manufacturers/${id}`}>
                      {manufacturer.name}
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
            <p className="text-lg font-medium">Failed to load manufacturer</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
        ) : !manufacturer ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Building2 className="h-12 w-12 mb-3 text-muted-foreground/70" />
            <p className="text-lg font-medium">Manufacturer not found</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Edit Manufacturer</CardTitle>
              </CardHeader>
              <CardContent>
                <ManufacturerForm
                  defaultValues={{
                    name: manufacturer.name,
                    logo: manufacturer.logo || "",
                  }}
                  onSubmit={handleSubmit}
                  onCancel={handleCancel}
                  isSubmitting={updateManufacturer.isPending}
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
