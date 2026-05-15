import type { PermissionAction } from "@pin/contracts/roles";

interface Permission {
  key: PermissionAction;
  label: string;
  description: string;
}

interface PermissionGroup {
  label: string;
  description: string;
  permissions: Permission[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    label: "Pins",
    description: "Work orders, tasks, and maintenance requests.",
    permissions: [
      {
        key: "pins.write",
        label: "Create & Edit",
        description:
          "Create new pins, edit details, manage checklists and forms.",
      },
      {
        key: "pins.reassign",
        label: "Reassign",
        description:
          "Reassign pins to other users. Users can always self-assign.",
      },
      {
        key: "pins.delete",
        label: "Delete",
        description: "Permanently delete pins. Cannot be undone.",
      },
    ],
  },
  {
    label: "Equipment",
    description: "Physical assets, machines, and systems.",
    permissions: [
      {
        key: "equipment.read",
        label: "View",
        description:
          "See equipment details, condition, maintenance history, and linked pins.",
      },
      {
        key: "equipment.write",
        label: "Create & Edit",
        description:
          "Add new equipment, update condition and details, manage types and manufacturers.",
      },
      {
        key: "equipment.delete",
        label: "Delete",
        description:
          "Delete equipment, types, and manufacturers. Cannot be undone.",
      },
    ],
  },
  {
    label: "Inventory",
    description: "Supplies, parts, and consumable items.",
    permissions: [
      {
        key: "inventory.read",
        label: "View",
        description:
          "See inventory levels, thresholds, suppliers, and categories.",
      },
      {
        key: "inventory.write",
        label: "Create & Edit",
        description:
          "Add new inventory items, update quantities, manage categories and suppliers.",
      },
      {
        key: "inventory.delete",
        label: "Delete",
        description:
          "Delete inventory items, categories, and suppliers. Cannot be undone.",
      },
    ],
  },
  {
    label: "Incidents",
    description: "Security, safety, and medical incidents.",
    permissions: [
      {
        key: "incidents.read",
        label: "View All",
        description:
          "View all incidents. Without this, users only see incidents they follow or reported.",
      },
      {
        key: "incidents.write",
        label: "Create & Edit",
        description:
          "Create new incidents, edit details, change status, and manage followers.",
      },
      {
        key: "incidents.close",
        label: "Close",
        description:
          "Close incidents with completion notes. Includes viewing closed and historical incidents.",
      },
    ],
  },
  {
    label: "Users",
    description:
      "All users can view profiles. This controls management access.",
    permissions: [
      {
        key: "users.write",
        label: "Create & Edit",
        description:
          "Create and edit user accounts. Assign roles and departments.",
      },
      {
        key: "users.delete",
        label: "Delete",
        description: "Delete user accounts. Cannot be undone.",
      },
    ],
  },
  {
    label: "Departments",
    description:
      "All users can view departments. This controls management access.",
    permissions: [
      {
        key: "departments.write",
        label: "Create & Edit",
        description: "Create and rename departments.",
      },
      {
        key: "departments.delete",
        label: "Delete",
        description: "Delete departments. Cannot be undone.",
      },
    ],
  },
  {
    label: "Locations",
    description: "All users can view locations. This controls edit access.",
    permissions: [
      {
        key: "locations.write",
        label: "Edit",
        description: "Update location details and manage emergency contacts.",
      },
    ],
  },
  {
    label: "Analytics",
    description: "Dashboards, reports, and performance metrics.",
    permissions: [
      {
        key: "analytics.read",
        label: "View",
        description:
          "Access analytics dashboards, daily summaries, and department metrics.",
      },
    ],
  },
  {
    label: "Administration",
    description: "Communication and configuration tools.",
    permissions: [
      {
        key: "chat.broadcast",
        label: "Broadcast",
        description: "Send announcements via the broadcast channel.",
      },
      {
        key: "settings.write",
        label: "Manage",
        description: "Manage tenant configuration, roles, and audit log.",
      },
    ],
  },
];
