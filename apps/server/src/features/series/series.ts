import express from "express";

import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import {
  cloneSeriesRequestSchema,
  deleteSeriesRequestSchema,
  endSeriesRequestSchema,
  seriesInstancesQuerySchema,
  seriesListQuerySchema,
  seriesTimelineQuerySchema,
  setRecurrenceGroupRequestSchema,
  updateSeriesFollowersRequestSchema,
  updateSeriesScheduleRequestSchema,
  updateSeriesTemplateRequestSchema,
} from "@pin/contracts/series";

import { create } from "../pins/services";
import { getSeriesInstances } from "./instances";
import {
  cloneSeriesByRecurrenceId,
  deleteSeries,
  endSeries,
  pauseSeries,
  resumeSeries,
  setRecurrenceGroup,
  updateSchedule,
} from "./operations";
import {
  getSeriesDetails,
  getSeriesTimeline,
  listSeries,
  updateSeriesFollowers,
  updateSeriesTemplate,
} from "./series-management";

const router = express.Router();

router
  .get(
    "/",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { active, status, frequency, departmentId, search, limit, offset } =
        seriesListQuerySchema.parse(req.query);

      const ctx = req.ctx!;
      const result = await listSeries(
        {
          active,
          status,
          frequency,
          departmentId,
          search,
          limit,
          offset,
        },
        ctx,
      );
      res.json({
        data: result.data,
        meta: { totalCount: result.totalCount },
      });
    }),
  )
  .get(
    "/timeline",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { frequency, departmentId } = seriesTimelineQuerySchema.parse(
        req.query,
      );
      const ctx = req.ctx!;
      const data = await getSeriesTimeline(ctx, {
        frequency,
        departmentId,
      });
      res.json({ data: data, meta: { totalCount: data.length } });
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const details = await getSeriesDetails(req.params.id);
      res.json({ data: details });
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateSeriesTemplateRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      await updateSeriesTemplate(req.params.id, req.body);
      const details = await getSeriesDetails(req.params.id);
      res.json({ data: details });
    }),
  )
  .put(
    "/:id/followers",
    validate({
      body: updateSeriesFollowersRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const result = await updateSeriesFollowers(
        req.params.id,
        req.body.followerIds,
      );
      res.json({ data: result });
    }),
  )
  .post(
    "/:id/pause",
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      const result = await pauseSeries(req.params.id, user);
      res.json({ data: result });
    }),
  )
  .post(
    "/:id/resume",
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      const result = await resumeSeries(req.params.id, user);
      res.json({ data: result });
    }),
  )
  .post(
    "/:id/end",
    validate({
      body: endSeriesRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      const result = await endSeries(req.params.id, req.body, user);
      res.json({ data: result });
    }),
  )
  .post(
    "/:id/delete",
    validate({
      body: deleteSeriesRequestSchema,
    }),
    authenticate,
    requirePermission("pins.delete"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      await deleteSeries(req.params.id, req.body, user);
      res.status(204).send();
    }),
  )
  .post(
    "/:id/update-schedule",
    validate({
      body: updateSeriesScheduleRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      const result = await updateSchedule(
        req.params.id,
        req.body.timeOfDay,
        req.body.effectiveDate,
        user,
        req.body.newCreationDate,
        req.body.newDaysToComplete,
      );
      res.json({ data: result });
    }),
  )
  .post(
    "/:id/clone",
    validate({
      body: cloneSeriesRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      const newPin = await cloneSeriesByRecurrenceId(
        req.params.id,
        req.body,
        user,
        create,
      );
      res.status(201).json({ data: newPin });
    }),
  )
  .get(
    "/:id/instances",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { filter, limit, offset } = seriesInstancesQuerySchema.parse(
        req.query,
      );
      const instances = await getSeriesInstances({
        recurrenceId: req.params.id,
        filter,
        limit,
        offset,
      });
      res.json({ data: instances });
    }),
  )
  .put(
    "/:id/group",
    validate({
      body: setRecurrenceGroupRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      await setRecurrenceGroup(req.params.id, req.body.groupId);
      res.status(204).send();
    }),
  );

export default router;
