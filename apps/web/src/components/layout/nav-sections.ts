import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  Building2,
  FolderKanban,
  LayoutDashboard,
  Map,
  MapPin,
  MessageSquare,
  Package,
  Pin,
  Settings,
  Shield,
  Users,
  Wrench,
} from "lucide-react";

export type TabValue =
  | "overview"
  | "users"
  | "teams"
  | "pins"
  | "projects"
  | "incidents"
  | "equipment"
  | "inventory"
  | "map"
  | "locations"
  | "analytics"
  | "notifications"
  | "chat"
  | "settings";

export interface NavSubItem {
  href: string;
  label: string;
  permission?: string;
}

export interface NavItem {
  value: TabValue;
  label: string;
  icon: LucideIcon;
  permission?: string;
  subItems?: NavSubItem[];
  subItemsPermission?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const TABS: TabValue[] = [
  "overview",
  "users",
  "teams",
  "equipment",
  "inventory",
  "locations",
  "pins",
  "projects",
  "incidents",
  "map",
  "analytics",
  "notifications",
  "chat",
  "settings",
];

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Home",
    items: [
      { value: "overview", label: "Overview", icon: LayoutDashboard },
      { value: "notifications", label: "Notifications", icon: Bell },
      { value: "chat", label: "Chat", icon: MessageSquare },
    ],
  },
  {
    label: "Operations",
    items: [
      { value: "map", label: "Map", icon: Map },
      {
        value: "pins",
        label: "Pins",
        icon: Pin,
        subItems: [
          { href: "/pins", label: "All Pins" },
          { href: "/pins/series", label: "Recurring Pins" },
          { href: "/pins/groups", label: "Groups" },
        ],
      },
      {
        value: "projects",
        label: "Projects",
        icon: FolderKanban,
      },
      {
        value: "equipment",
        label: "Equipment",
        icon: Wrench,
        subItemsPermission: "equipment.write",
        subItems: [
          { href: "/equipment", label: "All Equipment" },
          { href: "/equipment/types", label: "Equipment Types" },
          { href: "/equipment/manufacturers", label: "Manufacturers" },
        ],
      },
      {
        value: "inventory",
        label: "Inventory",
        icon: Package,
        subItemsPermission: "inventory.write",
        subItems: [
          { href: "/inventory", label: "All Inventory" },
          { href: "/inventory/categories", label: "Categories" },
          { href: "/inventory/suppliers", label: "Suppliers" },
        ],
      },
      { value: "locations", label: "Locations", icon: MapPin },
      { value: "incidents", label: "Incidents", icon: Shield },
    ],
  },
  {
    label: "Management",
    items: [
      {
        value: "users",
        label: "Users",
        icon: Users,
        permission: "users.write",
      },
      {
        value: "teams",
        label: "Teams",
        icon: Building2,
        permission: "departments.write",
      },
      {
        value: "analytics",
        label: "Analytics",
        icon: BarChart3,
        subItems: [
          { href: "/analytics", label: "Pins" },
          { href: "/analytics/incidents", label: "Incidents" },
          { href: "/analytics/equipment", label: "Equipment" },
          { href: "/analytics/inventory", label: "Inventory" },
        ],
      },
      {
        value: "settings",
        label: "Settings",
        icon: Settings,
        subItems: [
          { href: "/settings", label: "Account Settings" },
          {
            href: "/settings/organization",
            label: "Organization Settings",
            permission: "settings.write",
          },
          {
            href: "/settings/roles",
            label: "Roles & Permissions",
            permission: "users.write",
          },
          {
            href: "/settings/audit-log",
            label: "Audit Log",
            permission: "settings.write",
          },
        ],
      },
    ],
  },
];
