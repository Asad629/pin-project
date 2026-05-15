"use client";

import { CategoryForm } from "@/components/inventory/categories/category-form";
import { useCreateInventoryCategory } from "@/components/inventory/hooks/use-inventory";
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
import type { CreateInventoryCategoryFormData } from "@/lib/schemas";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NewCategoryPage() {
  const router = useRouter();
  const canWrite = useHasPermission("inventory.write");

  useEffect(() => {
    if (!canWrite) router.replace("/inventory");
  }, [canWrite, router]);

  const createCategory = useCreateInventoryCategory();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateInventoryCategoryFormData) => {
    await createCategory.mutateAsync(data);
    router.push("/inventory/categories");
  };

  const handleCancel = () => {
    router.push("/inventory/categories");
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
                <Link href="/inventory/categories">Categories</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Add Category</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Add Inventory Category</CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryForm
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isSubmitting={createCategory.isPending}
                submitLabel="Create"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
