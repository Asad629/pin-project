"use client";

import { CategoryForm } from "@/components/inventory/categories/category-form";
import {
  useInventoryCategoryDetails,
  useUpdateInventoryCategory,
} from "@/components/inventory/hooks/use-inventory";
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
import type { CreateInventoryCategoryFormData } from "@/lib/schemas";
import { AlertTriangle, Package } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

export default function EditCategoryPage({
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

  const { data: category, isLoading, error } = useInventoryCategoryDetails(id);
  const updateCategory = useUpdateInventoryCategory();

  if (!canWrite) return null;

  const handleSubmit = async (data: CreateInventoryCategoryFormData) => {
    await updateCategory.mutateAsync({ id, data });
    router.replace(`/inventory/categories/${id}`);
  };

  const handleCancel = () => {
    router.replace(`/inventory/categories/${id}`);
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
            {category && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/inventory/categories/${id}`}>
                      {category.name}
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
            <p className="text-lg font-medium">Failed to load category</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
        ) : !category ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Package className="h-12 w-12 mb-3 text-muted-foreground/70" />
            <p className="text-lg font-medium">Category not found</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Edit Category</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoryForm
                  defaultValues={{ name: category.name }}
                  onSubmit={handleSubmit}
                  onCancel={handleCancel}
                  isSubmitting={updateCategory.isPending}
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
