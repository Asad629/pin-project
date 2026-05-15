import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { idParamsSchema } from "@pin/contracts/common";
import {
  createRoleRequestSchema,
  updateRoleRequestSchema,
} from "@pin/contracts/roles";
import express from "express";
import {
  createRole,
  deleteRole,
  getRoleById,
  listRoles,
  updateRole,
} from "./roles.service";

const router = express.Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (_req, res) => {
    const result = await listRoles();
    res.json(result);
  }),
);

router.get(
  "/:id",
  validate({ params: idParamsSchema }),
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await getRoleById(req.params.id);
    res.json(result);
  }),
);

router.post(
  "/",
  validate({ body: createRoleRequestSchema }),
  authenticate,
  requirePermission("users.write"),
  asyncHandler(async (req, res) => {
    const result = await createRole(req.body, req.audit!);
    res.status(201).json(result);
  }),
);

router.put(
  "/:id",
  validate({
    params: idParamsSchema,
    body: updateRoleRequestSchema,
  }),
  authenticate,
  requirePermission("users.write"),
  asyncHandler(async (req, res) => {
    const result = await updateRole(req.params.id, req.body, req.audit!);
    res.json(result);
  }),
);

router.delete(
  "/:id",
  validate({ params: idParamsSchema }),
  authenticate,
  requirePermission("users.write"),
  asyncHandler(async (req, res) => {
    await deleteRole(req.params.id, req.audit!);
    res.status(204).send();
  }),
);

export default router;
