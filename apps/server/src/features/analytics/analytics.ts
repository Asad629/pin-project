import { buildCacheKey, getCached, setCached } from "@/lib/redis";
import { getTenant, getTenantId } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { TZDate } from "@date-fns/tz";
import {
  analyticsDepartmentQuerySchema,
  analyticsIncidentsQuerySchema,
  analyticsPinsQuerySchema,
} from "@pin/contracts/analytics";
import prisma from "@pin/database";
import { subDays } from "date-fns";
import express from "express";
import { getAnalytics } from "./analytics-service";
import { getTimeSeries } from "./analytics-timeseries-service";
import type { DailySummaryPayload } from "./daily-summary-service";
import { getEquipmentAnalytics } from "./equipment-analytics-service";
import { getIncidentAnalytics } from "./incident-analytics-service";
import { getInventoryAnalytics } from "./inventory-analytics-service";

const router = express.Router();

router.get(
  "/",
  validate({
    query: analyticsPinsQuerySchema,
  }),
  authenticate,
  requirePermission("analytics.read"),
  asyncHandler(async (req, res) => {
    const { dateRange, departmentIds, type } = req.query;
    const tenantId = getTenantId();
    const cacheKey = buildCacheKey("analytics", tenantId, "pins", {
      dateRange: dateRange as string,
      departmentIds: departmentIds as string,
      type: type as string,
    });

    const cached = await getCached(cacheKey);
    if (cached) {
      res.json({ data: cached });
      return;
    }

    const parsedDepartmentIds = departmentIds
      ? (departmentIds as string).split(",")
      : undefined;

    const analytics = await getAnalytics({
      dateRange: dateRange as string,
      departmentIds: parsedDepartmentIds,
      type: type as "single-instance" | "recurring" | undefined,
    });

    await setCached(cacheKey, analytics);
    res.json({ data: analytics });
  }),
);

router.get(
  "/timeseries",
  validate({
    query: analyticsPinsQuerySchema,
  }),
  authenticate,
  requirePermission("analytics.read"),
  asyncHandler(async (req, res) => {
    const { dateRange, departmentIds, type } = req.query;
    const tenantId = getTenantId();
    const cacheKey = buildCacheKey("analytics", tenantId, "timeseries", {
      dateRange: dateRange as string,
      departmentIds: departmentIds as string,
      type: type as string,
    });

    const cached = await getCached(cacheKey);
    if (cached) {
      res.json({ data: cached });
      return;
    }

    const parsedDepartmentIds = departmentIds
      ? (departmentIds as string).split(",")
      : undefined;

    const timeseries = await getTimeSeries({
      dateRange: dateRange as string,
      departmentIds: parsedDepartmentIds,
      type: type as "single-instance" | "recurring" | undefined,
    });

    await setCached(cacheKey, timeseries);
    res.json({ data: timeseries });
  }),
);

router.get(
  "/equipment",
  validate({
    query: analyticsDepartmentQuerySchema,
  }),
  authenticate,
  requirePermission("analytics.read"),
  asyncHandler(async (req, res) => {
    const { departmentIds } = req.query;
    const tenantId = getTenantId();
    const cacheKey = buildCacheKey("analytics", tenantId, "equipment", {
      departmentIds: departmentIds as string,
    });

    const cached = await getCached(cacheKey);
    if (cached) {
      res.json({ data: cached });
      return;
    }

    const parsedDepartmentIds = departmentIds
      ? (departmentIds as string).split(",")
      : undefined;

    const data = await getEquipmentAnalytics({
      departmentIds: parsedDepartmentIds,
    });

    await setCached(cacheKey, data);
    res.json({ data: data });
  }),
);

router.get(
  "/inventory",
  validate({
    query: analyticsDepartmentQuerySchema,
  }),
  authenticate,
  requirePermission("analytics.read"),
  asyncHandler(async (req, res) => {
    const { departmentIds } = req.query;
    const tenantId = getTenantId();
    const cacheKey = buildCacheKey("analytics", tenantId, "inventory", {
      departmentIds: departmentIds as string,
    });

    const cached = await getCached(cacheKey);
    if (cached) {
      res.json({ data: cached });
      return;
    }

    const parsedDepartmentIds = departmentIds
      ? (departmentIds as string).split(",")
      : undefined;

    const data = await getInventoryAnalytics({
      departmentIds: parsedDepartmentIds,
    });

    await setCached(cacheKey, data);
    res.json({ data: data });
  }),
);

router.get(
  "/incidents",
  validate({
    query: analyticsIncidentsQuerySchema,
  }),
  authenticate,
  requirePermission("analytics.read"),
  asyncHandler(async (req, res) => {
    const { dateRange } = req.query;
    const tenantId = getTenantId();
    const cacheKey = buildCacheKey("analytics", tenantId, "incidents", {
      dateRange: dateRange as string,
    });

    const cached = await getCached(cacheKey);
    if (cached) {
      res.json({ data: cached });
      return;
    }

    const data = await getIncidentAnalytics({
      dateRange: dateRange as string,
    });

    await setCached(cacheKey, data);
    res.json({ data: data });
  }),
);

router.get(
  "/daily-summary",
  validate({
    query: analyticsDepartmentQuerySchema,
  }),
  authenticate,
  requirePermission("analytics.read"),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const tz = tenant.timezone;

    const now = new TZDate(new Date(), tz);
    const yesterday = subDays(now, 1);
    const dateOnly = new Date(
      Date.UTC(
        yesterday.getFullYear(),
        yesterday.getMonth(),
        yesterday.getDate(),
      ),
    );

    const summary = await prisma.dailySummary.findFirst({
      where: {
        date: dateOnly,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!summary) {
      res.json({ data: null });
      return;
    }

    const data = summary.data as unknown as DailySummaryPayload;
    const { departmentIds } = req.query;

    if (departmentIds) {
      const deptIdSet = new Set((departmentIds as string).split(","));

      data.completedPins = data.completedPins.filter((p: any) =>
        deptIdSet.has(p.departmentId),
      );
      data.teamActivity = data.teamActivity.filter((t) =>
        deptIdSet.has(t.departmentId),
      );
      data.createdPins = data.createdPins.filter((p: any) =>
        deptIdSet.has(p.departmentId),
      );

      data.summary = {
        pinsCompleted: data.completedPins.length,
        pinsCreated: data.createdPins.length,
        activeTeamMembers: new Set(data.teamActivity.map((t) => t.user.id))
          .size,
        totalTimeLoggedMinutes: data.completedPins.reduce(
          (sum: number, p: any) => sum + (p.completion?.totalTimeMinutes ?? 0),
          0,
        ),
      };
    }

    res.json({
      data: {
        date: dateOnly.toISOString().split("T")[0],
        ...data,
      },
    });
  }),
);

export default router;
