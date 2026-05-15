import Boom from "@hapi/boom";
import prisma from "@pin/database";
import express from "express";

import { validate } from "@/middleware/validate";
import {
  authenticate,
  requirePermission,
  requireSelfOrPermission,
} from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { getRelatedPins } from "@/utils/relatedPins";
import {
  bulkAssignAutoFollowLocationsRequestSchema,
  setUserAutoFollowLocationsRequestSchema,
  updateUserRequestSchema,
  userListQuerySchema,
  userPinsQuerySchema,
  userSearchQuerySchema,
} from "@pin/contracts/users";
import {
  bulkAssignAutoFollowLocations,
  listAutoFollowLocationsForUser,
  setAutoFollowLocationsForUser,
} from "./services/autoFollowLocations";
import {
  deleteUser,
  getUserById,
  listUsers,
  searchUsers,
  updateUser,
} from "./services/crud";

const router = express.Router();

router
  .get(
    "/",
    validate({
      query: userListQuerySchema,
    }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { q, limit, offset, departmentIds, roleId } = req.query as any;
      res.json(await listUsers({ q, limit, offset, departmentIds, roleId }));
    }),
  )
  .get(
    "/search",
    validate({
      query: userSearchQuerySchema,
    }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { query, limit } = req.query as any;
      res.json(await searchUsers(query, limit));
    }),
  )
  .get(
    "/:id",
    authenticate,
    asyncHandler(async (req, res) => {
      res.json(await getUserById(req.params.id));
    }),
  )
  .get(
    "/:id/pins",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { limit, offset, type } = userPinsQuerySchema.parse(req.query);

      const user = await prisma.user.findFirst({
        where: { id, deletedAt: null },
        select: { id: true },
      });

      if (!user) {
        throw Boom.notFound("User not found");
      }

      const where =
        type === "assigned"
          ? { assigneeId: id, deletedAt: null }
          : { reportedById: id, deletedAt: null };

      res.json(await getRelatedPins({ where, ctx: req.ctx!, limit, offset }));
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateUserRequestSchema,
    }),
    authenticate,
    requireSelfOrPermission("users.write"),
    asyncHandler(async (req, res) => {
      const isSelfEdit = req.user?.id === req.params.id;
      const hasWritePermission = req.permissions?.includes("users.write");
      const body = { ...req.body };

      if (isSelfEdit && !hasWritePermission) {
        delete body.roleId;
        delete body.departmentIds;
        delete body.email;
      }

      res.json(await updateUser(req.params.id, body, req.user!, req.audit!));
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("users.delete"),
    asyncHandler(async (req, res) => {
      await deleteUser(req.params.id, req.audit!);
      res.status(204).send();
    }),
  )
  .get(
    "/:id/auto-follow-locations",
    authenticate,
    requireSelfOrPermission("users.write"),
    asyncHandler(async (req, res) => {
      res.json(await listAutoFollowLocationsForUser(req.params.id));
    }),
  )
  .put(
    "/:id/auto-follow-locations",
    validate({
      body: setUserAutoFollowLocationsRequestSchema,
    }),
    authenticate,
    requirePermission("users.write"),
    asyncHandler(async (req, res) => {
      res.json(
        await setAutoFollowLocationsForUser(
          req.params.id,
          req.body.locationIds,
          req.audit!,
        ),
      );
    }),
  )
  .post(
    "/auto-follow-locations/bulk",
    validate({
      body: bulkAssignAutoFollowLocationsRequestSchema,
    }),
    authenticate,
    requirePermission("users.write"),
    asyncHandler(async (req, res) => {
      res.json(
        await bulkAssignAutoFollowLocations(
          req.body.userIds,
          req.body.locationIds,
          req.audit!,
        ),
      );
    }),
  );

export default router;
