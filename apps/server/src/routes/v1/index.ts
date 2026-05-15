import analyticsRouter from "@/features/analytics";
import auditLogRouter from "@/features/audit-log";
import authRouter from "@/features/auth";
import chatRouter from "@/features/chat";
import departmentRouter from "@/features/department";
import emailsRouter from "@/features/emails";
import equipmentRouter from "@/features/equipment";
import globalSearchRouter from "@/features/global-search";
import healthRouter from "@/features/health";
import incidentRouter from "@/features/incidents";
import inventoryRouter from "@/features/inventory";
import locationsRouter from "@/features/locations";
import mediaRouter from "@/features/media";
import notificationRouter from "@/features/notifications";
import ogRouter from "@/features/og";
import pinsRouter from "@/features/pins";
import checklistRouter from "@/features/pins/checklist";
import formFieldsRouter from "@/features/pins/form-fields";
import projectsRouter from "@/features/project";
import publicPinsRouter from "@/features/public-pins";
import rolesRouter from "@/features/roles";
import seriesRouter from "@/features/series";
import settingsRouter from "@/features/settings";
import tenantsRouter from "@/features/tenant";
import userRouter from "@/features/user";
import express from "express";

const router = express.Router();

const defaultRoutes = [
  { path: "/pins", route: pinsRouter },
  { path: "/departments", route: departmentRouter },
  { path: "/users", route: userRouter },
  { path: "/roles", route: rolesRouter },
  { path: "/auth", route: authRouter },
  { path: "/media", route: mediaRouter },
  { path: "/notifications", route: notificationRouter },
  { path: "/analytics", route: analyticsRouter },
  { path: "/equipment", route: equipmentRouter },
  { path: "/search", route: globalSearchRouter },
  { path: "/locations", route: locationsRouter },
  { path: "/checklist", route: checklistRouter },
  { path: "/form-fields", route: formFieldsRouter },
  { path: "/chat", route: chatRouter },
  { path: "/tenants", route: tenantsRouter },
  { path: "/inventory", route: inventoryRouter },
  { path: "/incidents", route: incidentRouter },
  { path: "/projects", route: projectsRouter },
  { path: "/emails", route: emailsRouter },
  { path: "/og", route: ogRouter },
  { path: "/series", route: seriesRouter },
  { path: "/health", route: healthRouter },
  { path: "/public", route: publicPinsRouter },
  { path: "/audit-logs", route: auditLogRouter },
  { path: "/settings", route: settingsRouter },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
