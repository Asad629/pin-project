"use client";

import {
  useSupplierDetails,
  useUpdateSupplier,
} from "@/components/inventory/hooks/use-inventory";
import { SupplierForm } from "@/components/inventory/suppliers/supplier-form";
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
import type { CreateSupplierFormData } from "@/lib/schemas";
import { AlertTriangle, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

export default function EditSupplierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canWrite = useHasPermission("inventory.write");
  const { id } = use(params);

  useEffect(() => {
    if (!canWrite) router.replace("/inventory");
  }, [canWrite, router]);

  const { data: supplier, isLoading, error } = useSupplierDetails(id);
  const updateSupplier = useUpdateSupplier();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateSupplierFormData) => {
    await updateSupplier.mutateAsync({ id, data });
    router.replace(`/inventory/suppliers/${id}`);
  };

  const handleCancel = () => {
    router.replace(`/inventory/suppliers/${id}`);
  };

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/inventory">Inventory</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/inventory/suppliers">Suppliers</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {supplier && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/inventory/suppliers/${id}`}>
                      {supplier.name}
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
            <p className="text-lg font-medium">Failed to load supplier</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
        ) : !supplier ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Truck className="h-12 w-12 mb-3 text-muted-foreground/70" />
            <p className="text-lg font-medium">Supplier not found</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Edit Supplier</CardTitle>
              </CardHeader>
              <CardContent>
                <SupplierForm
                  defaultValues={{
                    name: supplier.name,
                    logo: supplier.logo || "",
                  }}
                  onSubmit={handleSubmit}
                  onCancel={handleCancel}
                  isSubmitting={updateSupplier.isPending}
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
