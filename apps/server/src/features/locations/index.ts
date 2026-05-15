import createNotesRouter from "@/features/notes";
import {
  listAutoFollowUsersForLocation,
  setAutoFollowUsersForLocation,
} from "@/features/user/services/autoFollowLocations";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { updateMediaRelation } from "@/utils/mediaOperations";
import { getRelatedPins } from "@/utils/relatedPins";
import Boom from "@hapi/boom";
import {
  mediaOperationSchema,
  paginatedSearchQuerySchema,
  relatedPinsQuerySchema,
} from "@pin/contracts/common";
import {
  createEmergencyContactRequestSchema,
  createLocationRequestSchema,
  locationListQuerySchema,
  setLocationAutoFollowUsersRequestSchema,
  updateEmergencyContactRequestSchema,
  updateLocationRequestSchema,
} from "@pin/contracts/locations";
import prisma from "@pin/database";
import express from "express";
import {
  createLocation,
  getLocationById,
  getLocationEquipment,
  getLocationFilters,
  listLocations,
  searchLocations,
  updateLocation,
} from "./services/crud";
import {
  addEmergencyContact,
  deleteEmergencyContact,
  updateEmergencyContact,
} from "./services/emergencyContacts";
import { syncTenantLocations } from "./sync/locationSyncService";
import type { LocationFiltersParams } from "./types/locationFilters";
const router = express.Router();

router.use("/", createNotesRouter("location"));

router
  .get(
    "/filters",
    authenticate,
    asyncHandler(async (_req, res) => {
      res.json(await getLocationFilters());
    }),
  )
  .get(
    "/",
    authenticate,
    asyncHandler(async (req, res) => {
      const { limit, offset, building, levelId } =
        locationListQuerySchema.parse(req.query);

      const filters: LocationFiltersParams = {
        building,
        levelId,
      };

      res.json(await listLocations(filters, limit, offset));
    }),
  )
  .get(
    "/search",
    authenticate,
    asyncHandler(async (req, res) => {
      const { q, limit, offset } = paginatedSearchQuerySchema.parse(req.query);

      if (!q) {
        return res.json({ data: [], meta: { totalCount: 0 } });
      }

      res.json(await searchLocations(q, limit, offset));
    }),
  )
  .get(
    "/:locationId",
    authenticate,
    asyncHandler(async (req, res) => {
      res.json(await getLocationById(req.params.locationId, req.ctx!));
    }),
  )
  .get(
    "/:locationId/pins",
    authenticate,
    asyncHandler(async (req, res) => {
      const { locationId } = req.params;
      const { completed, limit, offset } = relatedPinsQuerySchema.parse(
        req.query,
      );

      const location = await prisma.locations.findFirst({
        where: { id: locationId },
        select: { id: true },
      });

      if (!location) {
        throw Boom.notFound("Location not found");
      }

      const where: Record<string, unknown> = {
        locationId,
        deletedAt: null,
        status: { not: "CANCELLED" },
      };
      if (completed === "true") {
        where.completion = { isNot: null };
      } else if (completed === "false") {
        where.completion = null;
      }

      res.json(await getRelatedPins({ where, ctx: req.ctx!, limit, offset }));
    }),
  )
  .post(
    "/",
    validate({
      body: createLocationRequestSchema,
    }),
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      const result = await createLocation(req.body, req.audit!);
      res.status(201).json(result);
    }),
  )
  .post(
    "/:locationId/media",
    validate({ body: mediaOperationSchema }),
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      const { operation, mediaIds } = req.body;
      await updateMediaRelation(
        "locations",
        req.params.locationId,
        operation,
        mediaIds,
      );
      res.status(204).send();
    }),
  )
  .put(
    "/:locationId",
    validate({
      body: updateLocationRequestSchema,
    }),
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      res.json(
        await updateLocation(req.params.locationId, req.body, req.audit!),
      );
    }),
  )
  .post(
    "/:locationId/emergency-contacts",
    validate({
      body: createEmergencyContactRequestSchema,
    }),
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      const result = await addEmergencyContact(
        req.params.locationId,
        req.body,
        req.audit!,
      );
      res.status(201).json(result);
    }),
  )
  .put(
    "/:locationId/emergency-contacts/:contactId",
    validate({
      body: updateEmergencyContactRequestSchema,
    }),
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      res.json(
        await updateEmergencyContact(
          req.params.contactId,
          req.body,
          req.audit!,
        ),
      );
    }),
  )
  .delete(
    "/:locationId/emergency-contacts/:contactId",
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      await deleteEmergencyContact(req.params.contactId, req.audit!);
      res.status(204).send();
    }),
  )
  .post(
    "/sync",
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (_req, res) => {
      const result = await syncTenantLocations();
      res.json({
        data: { message: "Location sync completed successfully", ...result },
      });
    }),
  )
  .get(
    "/:locationId/equipment",
    authenticate,
    asyncHandler(async (req, res) => {
      const { limit = "20", offset = "0" } = req.query;
      res.json(
        await getLocationEquipment(
          req.params.locationId,
          Number(limit),
          Number(offset),
        ),
      );
    }),
  )
  .get(
    "/:locationId/auto-follow-users",
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      res.json(await listAutoFollowUsersForLocation(req.params.locationId));
    }),
  )
  .put(
    "/:locationId/auto-follow-users",
    validate({
      body: setLocationAutoFollowUsersRequestSchema,
    }),
    authenticate,
    requirePermission("locations.write"),
    asyncHandler(async (req, res) => {
      res.json(
        await setAutoFollowUsersForLocation(
          req.params.locationId,
          req.body.userIds,
          req.audit!,
        ),
      );
    }),
  );

export default router;
