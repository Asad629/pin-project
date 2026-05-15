"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  useEmailSubscription,
  useUpdateEmailSubscription,
} from "@/components/settings/hooks/use-email-subscription";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "next-themes";

type SettingsRowProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

function SettingsSection({ children }: { children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface-raised shadow-[var(--shadow-sm)]">
      <div className="divide-y divide-border/70">{children}</div>
    </section>
  );
}

function SettingsRow({ title, description, children }: SettingsRowProps) {
  return (
    <div className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,320px)] md:items-center">
      <div className="min-w-0">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="w-full md:flex md:justify-end">{children}</div>
    </div>
  );
}

export default function AccountSettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { data: subscription, isLoading: subscriptionLoading } =
    useEmailSubscription();
  const updateSubscription = useUpdateEmailSubscription();
  const activeTheme = theme ?? resolvedTheme ?? "system";
  const dailySummarySubscribed =
    updateSubscription.isPending &&
    updateSubscription.variables?.subscribed !== undefined
      ? updateSubscription.variables.subscribed
      : (subscription?.subscribed ?? true);

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <span>Settings</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Account Settings</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-6 py-6">
          <SettingsSection>
            <SettingsRow
              title="Daily summary emails"
              description="Receive a daily email summary of team activity."
            >
              {subscriptionLoading ? (
                <Skeleton className="h-[1.15rem] w-8 rounded-full" />
              ) : (
                <Switch
                  checked={dailySummarySubscribed}
                  onCheckedChange={(checked) =>
                    updateSubscription.mutate({ subscribed: checked })
                  }
                  disabled={updateSubscription.isPending}
                />
              )}
            </SettingsRow>
            <SettingsRow
              title="Appearance"
              description="Choose the theme used by pin web."
            >
              <Select value={activeTheme} onValueChange={setTheme}>
                <SelectTrigger className="h-10 w-full md:w-[220px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
            </SettingsRow>
          </SettingsSection>
        </div>
      </div>
    </PageShell>
  );
}
