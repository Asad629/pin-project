import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import express from "express";

import {
  createPinGroup,
  deletePinGroup,
  getPinGroup,
  listPinGroups,
  updatePinGroup,
} from "./services";

import {
  createPinGroupSchema,
  getPinGroupQuerySchema,
  listPinGroupsQuerySchema,
  updatePinGroupSchema,
} from "./types";

const router = express.Router();

router
  .get(
    "/",
    validate({ query: listPinGroupsQuerySchema }),
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const result = await listPinGroups(req.query);
      res.json({
        data: result.data,
        meta: { totalCount: result.totalCount },
      });
    }),
  )
  .get(
    "/:id",
    validate({ query: getPinGroupQuerySchema }),
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const group = await getPinGroup(id, req.ctx!, req.query);
      res.json({ data: group });
    }),
  )
  .post(
    "/",
    validate({ body: createPinGroupSchema }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const user = req.user!;
      const group = await createPinGroup(req.body, user.id);
      res.status(201).json({ data: group });
    }),
  )
  .put(
    "/:id",
    validate({ body: updatePinGroupSchema }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const result = await updatePinGroup(id, req.body);
      res.json({ data: result });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("pins.delete"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      await deletePinGroup(id);
      res.status(204).send();
    }),
  );

export default router;
