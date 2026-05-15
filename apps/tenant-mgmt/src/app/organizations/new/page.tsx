"use client";

import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { useCreateOrganization } from "@/features/organizations/hooks";
import {
  createOrgSchema,
  type CreateOrgFormData,
} from "@/features/organizations/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CreateTenantRequest } from "@pin/contracts/tenants";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";

const TIMEZONES = [
  ["America/New_York", "Eastern (New York)"],
  ["America/Chicago", "Central (Chicago)"],
  ["America/Denver", "Mountain (Denver)"],
  ["America/Los_Angeles", "Pacific (Los Angeles)"],
  ["America/Anchorage", "Alaska"],
  ["Pacific/Honolulu", "Hawaii"],
  ["America/Phoenix", "Arizona (Phoenix)"],
  ["America/Toronto", "Toronto"],
  ["America/Vancouver", "Vancouver"],
  ["Europe/London", "London"],
  ["Europe/Paris", "Paris"],
  ["Europe/Berlin", "Berlin"],
  ["Asia/Tokyo", "Tokyo"],
  ["Asia/Shanghai", "Shanghai"],
  ["Asia/Singapore", "Singapore"],
  ["Australia/Sydney", "Sydney"],
  ["UTC", "UTC"],
] as const;

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border/70 bg-surface-raised shadow-[var(--shadow-xs)]">
      <div className="border-b border-border/70 px-6 py-5">
        <h2 className="text-base font-semibold tracking-tight text-heading">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="divide-y divide-border/70">{children}</div>
    </section>
  );
}

function FieldRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <FormItem className="grid items-center gap-2 px-6 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
      <FormLabel className="text-sm font-medium text-muted-foreground">
        {label}
      </FormLabel>
      <div className="min-w-0">
        <div className="min-w-0 max-w-md">{children}</div>
        <FormMessage />
      </div>
    </FormItem>
  );
}

export default function NewOrganizationPage() {
  const router = useRouter();
  const createOrganization = useCreateOrganization();

  const form = useForm<CreateOrgFormData>({
    resolver: zodResolver(createOrgSchema),
    defaultValues: {
      name: "",
      code: "",
      plan: "standard",
      timezone: "America/New_York",
      mappedInMapId: "",
      mappedInClientId: "",
      mappedInClientSecret: "",
      adminUser: {
        firstName: "",
        lastName: "",
        email: "",
      },
    },
  });

  const onSubmit = async (data: CreateOrgFormData) => {
    const request: CreateTenantRequest = data;
    const tenant = await createOrganization.mutateAsync(request);
    if (tenant?.id) {
      router.push(`/organizations/${tenant.id}`);
    } else {
      router.push("/organizations");
    }
  };

  const isPending = createOrganization.isPending;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex h-svh flex-col overflow-hidden bg-page">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-header-border bg-header px-4 backdrop-blur-xl">
          <SidebarTrigger />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/organizations">Organizations</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage>New</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
          <div className="w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormSection
                  title="General"
                  description="Basic organization settings."
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FieldRow label="Name">
                        <FormControl>
                          <Input placeholder="Acme Corp" {...field} />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FieldRow label="Code">
                        <FormControl>
                          <Input placeholder="acme-corp" {...field} />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="plan"
                    render={({ field }) => (
                      <FieldRow label="Plan">
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="standard">Standard</SelectItem>
                            <SelectItem value="premium">Premium</SelectItem>
                            <SelectItem value="enterprise">
                              Enterprise
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="timezone"
                    render={({ field }) => (
                      <FieldRow label="Timezone">
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {TIMEZONES.map(([value, optionLabel]) => (
                              <SelectItem key={value} value={value}>
                                {optionLabel}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FieldRow>
                    )}
                  />
                </FormSection>

                <FormSection
                  title="Mappedin"
                  description="Map credentials used for floor data and viewport."
                >
                  <FormField
                    control={form.control}
                    name="mappedInMapId"
                    render={({ field }) => (
                      <FieldRow label="Map ID">
                        <FormControl>
                          <Input placeholder="map-id" {...field} />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mappedInClientId"
                    render={({ field }) => (
                      <FieldRow label="Client ID">
                        <FormControl>
                          <Input placeholder="client-id" {...field} />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mappedInClientSecret"
                    render={({ field }) => (
                      <FieldRow label="Client Secret">
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="client-secret"
                            {...field}
                          />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                </FormSection>

                <FormSection
                  title="Initial admin user"
                  description="The first user who can sign in and manage this organization."
                >
                  <FormField
                    control={form.control}
                    name="adminUser.firstName"
                    render={({ field }) => (
                      <FieldRow label="First name">
                        <FormControl>
                          <Input placeholder="John" {...field} />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="adminUser.lastName"
                    render={({ field }) => (
                      <FieldRow label="Last name">
                        <FormControl>
                          <Input placeholder="Doe" {...field} />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="adminUser.email"
                    render={({ field }) => (
                      <FieldRow label="Email">
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="john@example.com"
                            {...field}
                          />
                        </FormControl>
                      </FieldRow>
                    )}
                  />
                </FormSection>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/organizations")}
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending && <Spinner className="mr-2" />}
                    Create organization
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
