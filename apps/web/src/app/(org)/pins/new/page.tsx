"use client";

import { useEquipmentDetails } from "@/components/equipment/hooks/use-equipment";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { CreatePinForm } from "@/components/pins/create/create-pin-form";
import { useProjectDetails } from "@/components/projects/hooks";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarInset } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { Repeat } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function CreatePinPage() {
  const searchParams = useSearchParams();

  const from = searchParams.get("from");
  const equipmentId = searchParams.get("equipmentId");
  const locationId = searchParams.get("locationId");
  const levelId = searchParams.get("levelId");
  const coordinates = searchParams.get("coordinates");
  const projectId = searchParams.get("projectId");

  const { data: equipment, isLoading: loadingEquipment } =
    useEquipmentDetails(equipmentId);
  const { data: project } = useProjectDetails(projectId ?? undefined);

  const prefillLocation =
    coordinates && levelId
      ? {
          coordinates,
          levelId,
        }
      : null;

  const getBreadcrumbLink = () => {
    switch (from) {
      case "map":
        return { href: "/map", label: "Map" };
      case "equipment":
        return { href: `/equipment/${equipmentId}`, label: "Equipment" };
      case "location":
        return { href: `/locations/${locationId}`, label: "Location" };
      case "project":
        return {
          href: projectId ? `/projects/${projectId}` : "/projects",
          label: project?.title || "Project",
        };
      default:
        return { href: "/pins", label: "Pins" };
    }
  };

  const breadcrumb = getBreadcrumbLink();

  if (equipmentId && loadingEquipment) {
    return (
      <SidebarInset className="flex items-center justify-center h-screen">
        <Spinner />
      </SidebarInset>
    );
  }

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
              <BreadcrumbPage>Create Pin</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Create New Pin
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Fill in the details below to create a new pin.
            </p>
            <Link
              href="/pins/series/new"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-2"
            >
              <Repeat className="h-3.5 w-3.5" />
              Create a recurring pin instead
            </Link>
          </div>

          <CreatePinForm
            prefillEquipment={equipment}
            prefillLocation={prefillLocation}
            prefillProjectId={projectId}
          />
        </div>
      </div>
    </PageShell>
  );
}
