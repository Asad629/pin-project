"use client";

import { GlobalSearch } from "@/components/global-search/global-search";
import { NavUser } from "@/components/nav-user";
import { useNotificationUnreadCount } from "@/components/notifications/hooks/use-notifications";
import { GeneralQrDialog } from "@/components/overview/general-qr-dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import {
  useHasIncidentAccess,
  useHasPermission,
  usePermissions,
} from "@/hooks/use-auth-access";
import { api } from "@/lib/api";
import { useChatProvider } from "@/lib/providers/chat-provider";
import { useAuthStore } from "@/lib/stores";
import { cn, getFullName } from "@/lib/utils";
import type { FacilityOption } from "@pin/contracts/auth";
import type { Tenant } from "@pin/contracts/entities";
import * as Sentry from "@sentry/nextjs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpenText,
  Bug,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  MapPin,
  Package,
  Plus,
  QrCode,
  Repeat,
  Shield,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { NAV_GROUPS, type NavGroup, type NavItem } from "./nav-sections";
import { getSectionUrl } from "./section-url-tracker";

const sidebarQuickActionClass =
  "flex h-9 w-full min-w-0 items-center justify-start gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 text-left text-sm font-medium text-blue-700 shadow-[var(--shadow-xs)] transition-colors hover:border-blue-500/30 hover:bg-blue-500/15 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-2.5 group-data-[collapsible=icon]:text-sidebar-foreground/72 group-data-[collapsible=icon]:shadow-none group-data-[collapsible=icon]:hover:bg-sidebar-accent group-data-[collapsible=icon]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hover:shadow-[var(--shadow-xs)]";

function NavBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive/95 px-1.5 text-[11px] font-semibold text-white shadow-[var(--shadow-xs)] tabular-nums">
      {count > 99 ? "99+" : count}
    </span>
  );
}

interface NavLinkItemProps {
  item: NavItem;
  isActive: boolean;
  badgeCount: number;
}

function NavLinkItem({ item, isActive, badgeCount }: NavLinkItemProps) {
  const pathname = usePathname();
  const href = useMemo(
    () => getSectionUrl(item.value),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.value, pathname],
  );

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
        <Link href={href}>
          <item.icon className={cn(isActive && "text-primary")} />
          <span>{item.label}</span>
          <NavBadge count={badgeCount} />
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

interface NavCollapsibleItemProps {
  item: NavItem;
  isActive: boolean;
  pathname: string;
}

function NavCollapsibleItem({
  item,
  isActive,
  pathname,
}: NavCollapsibleItemProps) {
  const { state } = useSidebar();
  const firstHref = item.subItems![0].href;

  if (state === "collapsed") {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
          <Link href={firstHref}>
            <item.icon className={cn(isActive && "text-primary")} />
            <span>{item.label}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible defaultOpen={isActive} className="group/collapsible">
      <SidebarMenuItem>
        <SidebarMenuButton asChild>
          <CollapsibleTrigger>
            <item.icon className={cn(isActive && "text-primary")} />
            <span className={cn(isActive && "font-medium")}>{item.label}</span>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </CollapsibleTrigger>
        </SidebarMenuButton>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.subItems!.map((subItem) => {
              const subIsActive =
                pathname === subItem.href ||
                (subItem.href !== `/${item.value}` &&
                  pathname.startsWith(`${subItem.href}/`));
              return (
                <SidebarMenuSubItem key={subItem.href}>
                  <SidebarMenuSubButton asChild isActive={subIsActive}>
                    <Link href={subItem.href}>
                      <span>{subItem.label}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              );
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

interface SidebarQuickActionsProps {
  hasIncidentWrite: boolean;
  tenant: Tenant | null;
}

function SidebarQuickActions({
  hasIncidentWrite,
  tenant,
}: SidebarQuickActionsProps) {
  const { state } = useSidebar();
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const menuSide = state === "collapsed" ? "right" : "bottom";
  const menuAlign = state === "collapsed" ? "center" : "start";

  return (
    <>
      <div className="mt-2 flex flex-col gap-1.5 group-data-[collapsible=icon]:mt-1 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            className={sidebarQuickActionClass}
            aria-label="Create"
            title="Create"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-blue-500/15 text-blue-700 dark:text-blue-300 group-data-[collapsible=icon]:size-auto group-data-[collapsible=icon]:rounded-none group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:text-sidebar-foreground/72">
              <Plus className="h-3.5 w-3.5 group-data-[collapsible=icon]:h-4 group-data-[collapsible=icon]:w-4" />
            </span>
            <span className="min-w-0 flex-1 truncate text-left group-data-[collapsible=icon]:hidden">
              Create
            </span>
            <ChevronDown className="ml-auto h-3.5 w-3.5 shrink-0 text-blue-700/60 dark:text-blue-300/70 group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={menuSide}
            align={menuAlign}
            sideOffset={8}
            className="w-52"
          >
            <DropdownMenuItem asChild>
              <Link href="/pins/new" className="cursor-pointer">
                <MapPin className="h-4 w-4 text-blue-500" />
                Pin
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/pins/series/new" className="cursor-pointer">
                <Repeat className="h-4 w-4 text-purple-500" />
                Recurring Pin
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/equipment/new" className="cursor-pointer">
                <Wrench className="h-4 w-4 text-orange-500" />
                Equipment
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/inventory/new" className="cursor-pointer">
                <Package className="h-4 w-4 text-green-500" />
                Inventory
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/projects/new" className="cursor-pointer">
                <FolderKanban className="h-4 w-4 text-purple-500" />
                Project
              </Link>
            </DropdownMenuItem>
            {hasIncidentWrite && (
              <DropdownMenuItem asChild>
                <Link href="/incidents/new" className="cursor-pointer">
                  <Shield className="h-4 w-4 text-red-500" />
                  Incident
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={!tenant}
              onSelect={() => setQrDialogOpen(true)}
              className="cursor-pointer"
            >
              <QrCode className="h-4 w-4 text-muted-foreground" />
              Public Form
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {tenant && (
        <GeneralQrDialog
          open={qrDialogOpen}
          onOpenChange={setQrDialogOpen}
          publicSubmissionId={tenant.publicSubmissionId}
          tenantName={tenant.name}
        />
      )}
    </>
  );
}

interface SidebarNavGroupProps {
  group: NavGroup;
  pathname: string;
  permissions: string[];
  hasIncidentAccess: boolean;
  hasIncidentWrite: boolean;
  hasAnalyticsRead: boolean;
  chatUnreadCount: number;
  notifUnreadCount: number;
  showDivider: boolean;
}

function SidebarNavGroup({
  group,
  pathname,
  permissions,
  hasIncidentAccess,
  hasIncidentWrite,
  hasAnalyticsRead,
  chatUnreadCount,
  notifUnreadCount,
  showDivider,
}: SidebarNavGroupProps) {
  const filteredItems = useMemo(
    () =>
      group.items
        .filter((item) => {
          if (item.permission && !permissions.includes(item.permission))
            return false;
          if (item.value === "analytics" && !hasAnalyticsRead) return false;
          if (
            item.value === "incidents" &&
            !hasIncidentAccess &&
            !hasIncidentWrite
          )
            return false;
          return true;
        })
        .map((item): NavItem => {
          if (item.subItems) {
            return {
              ...item,
              subItems: item.subItems.filter((sub) => {
                if (sub.permission && !permissions.includes(sub.permission)) {
                  return false;
                }
                if (sub.href === "/analytics/incidents" && !hasIncidentAccess) {
                  return false;
                }
                return true;
              }),
            };
          }
          return item;
        }),
    [
      group.items,
      permissions,
      hasAnalyticsRead,
      hasIncidentAccess,
      hasIncidentWrite,
    ],
  );

  if (filteredItems.length === 0) return null;

  return (
    <SidebarGroup
      aria-label={group.label}
      className={cn(
        showDivider &&
          "mt-2 border-t border-sidebar-border/70 pt-3 group-data-[collapsible=icon]:mt-1 group-data-[collapsible=icon]:pt-1",
      )}
    >
      <SidebarGroupContent>
        <SidebarMenu>
          {filteredItems.map((item) => {
            const href = `/${item.value}`;
            const isActive =
              pathname === href ||
              pathname.startsWith(`${href}/`) ||
              (item.subItems?.some(
                (sub) =>
                  pathname === sub.href || pathname.startsWith(`${sub.href}/`),
              ) ??
                false);

            const badgeCount =
              item.value === "chat"
                ? chatUnreadCount
                : item.value === "notifications"
                  ? notifUnreadCount
                  : 0;

            const showSubItems =
              item.subItems &&
              item.subItems.length > 0 &&
              (!item.subItemsPermission ||
                permissions.includes(item.subItemsPermission));

            if (showSubItems) {
              return (
                <NavCollapsibleItem
                  key={item.value}
                  item={item}
                  isActive={isActive}
                  pathname={pathname}
                />
              );
            }

            return (
              <NavLinkItem
                key={item.value}
                item={item}
                isActive={isActive}
                badgeCount={badgeCount}
              />
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { tenant, user, refreshToken, setAuth, setTenant, logout } =
    useAuthStore();

  const handleLogout = async () => {
    await api.logout();
  };
  const queryClient = useQueryClient();
  const permissions = usePermissions();
  const hasIncidentAccess = useHasIncidentAccess();
  const hasIncidentWrite = useHasPermission("incidents.write");
  const hasAnalyticsRead = useHasPermission("analytics.read");
  const { unreadCount: chatUnreadCount } = useChatProvider();
  const { data: notifData } = useNotificationUnreadCount();
  const notifUnreadCount = notifData?.data?.unreadCount ?? 0;
  const feedback = useMemo(() => Sentry.getFeedback(), []);
  const [switchingFacility, setSwitchingFacility] =
    useState<FacilityOption | null>(null);
  const facilitiesQuery = useQuery({
    queryKey: ["auth", "facilities"],
    queryFn: api.listFacilities,
    enabled: Boolean(user && tenant),
    staleTime: 5 * 60 * 1000,
  });

  const handleSwitchFacility = async (facility: FacilityOption) => {
    if (facility.isCurrent || switchingFacility) return;
    if (!refreshToken) {
      toast.error("Your session expired. Please sign in again.");
      logout();
      return;
    }

    setSwitchingFacility(facility);

    try {
      const result = await api.switchFacility(facility.id, refreshToken);
      queryClient.clear();
      setAuth(result.accessToken, result.refreshToken, result.user);
      setTenant(result.tenant);
      window.location.assign("/overview");
    } catch (error) {
      setSwitchingFacility(null);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to switch facilities. Please try again.",
      );
    }
  };

  return (
    <>
      {switchingFacility && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 text-center">
            <Spinner className="h-8 w-8 text-foreground" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Switching to {switchingFacility.name}
              </p>
            </div>
          </div>
        </div>
      )}
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-3 px-2 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:justify-center">
            <Link
              href="/overview"
              className="flex items-center gap-3 min-w-0 flex-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:flex-none"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-900 transition-all group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:rounded-lg">
                <Image
                  src="/pin-logo.png"
                  alt="Pin"
                  width={24}
                  height={24}
                  className="h-6 w-6 transition-all group-data-[collapsible=icon]:h-[18px] group-data-[collapsible=icon]:w-[18px]"
                />
              </div>
              <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                {tenant?.name}
              </span>
            </Link>
          </div>
          <div className="px-2 group-data-[collapsible=icon]:px-0">
            <GlobalSearch />
            <SidebarQuickActions
              hasIncidentWrite={hasIncidentWrite}
              tenant={tenant}
            />
          </div>
        </SidebarHeader>

        <SidebarContent>
          {NAV_GROUPS.map((group) => (
            <SidebarNavGroup
              key={group.label}
              group={group}
              pathname={pathname}
              permissions={permissions}
              hasIncidentAccess={hasIncidentAccess}
              hasIncidentWrite={hasIncidentWrite}
              hasAnalyticsRead={hasAnalyticsRead}
              chatUnreadCount={chatUnreadCount}
              notifUnreadCount={notifUnreadCount}
              showDivider={group.label !== "Home"}
            />
          ))}
        </SidebarContent>

        {feedback && (
          <div className="px-4 pb-2 group-data-[collapsible=icon]:px-1.5">
            <button
              type="button"
              onClick={async () => {
                const form = await feedback.createForm();
                form.appendToDom();
                form.open();
              }}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:p-2.5"
              aria-label="Report a bug"
              title="Report a bug"
            >
              <Bug className="h-3.5 w-3.5" />
              <span className="group-data-[collapsible=icon]:hidden">
                Report a bug
              </span>
            </button>
          </div>
        )}

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="View Docs">
                <a
                  href="https://docs.pin.works"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BookOpenText />
                  <span className="group-data-[collapsible=icon]:hidden">
                    View Docs
                  </span>
                  <ExternalLink className="ml-auto text-sidebar-foreground/50 group-data-[collapsible=icon]:hidden" />
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <NavUser
            user={user}
            userName={user ? getFullName(user) : ""}
            tenantName={tenant?.name || ""}
            onLogout={handleLogout}
            facilities={facilitiesQuery.data ?? []}
            isLoadingFacilities={facilitiesQuery.isLoading}
            isSwitchingFacility={Boolean(switchingFacility)}
            onSwitchFacility={handleSwitchFacility}
          />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </>
  );
}
