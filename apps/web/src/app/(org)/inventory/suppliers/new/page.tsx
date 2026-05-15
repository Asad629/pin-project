"use client";

import { useCreateSupplier } from "@/components/inventory/hooks/use-inventory";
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
import { useHasPermission } from "@/hooks/use-auth-access";
import type { CreateSupplierFormData } from "@/lib/schemas";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NewSupplierPage() {
  const router = useRouter();
  const canWrite = useHasPermission("inventory.write");

  useEffect(() => {
    if (!canWrite) router.replace("/inventory");
  }, [canWrite, router]);

  const createSupplier = useCreateSupplier();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateSupplierFormData) => {
    await createSupplier.mutateAsync(data);
    router.push("/inventory/suppliers");
  };

  const handleCancel = () => {
    router.push("/inventory/suppliers");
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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Add Supplier</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Add Supplier</CardTitle>
            </CardHeader>
            <CardContent>
              <SupplierForm
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isSubmitting={createSupplier.isPending}
                submitLabel="Create"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
