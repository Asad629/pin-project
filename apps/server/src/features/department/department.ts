import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { getRelatedPins } from "@/utils/relatedPins";
import Boom from "@hapi/boom";
import { stringIdParamsSchema } from "@pin/contracts/common";
import {
  createDepartmentRequestSchema,
  departmentListQuerySchema,
  updateDepartmentRequestSchema,
} from "@pin/contracts/departments";
import prisma from "@pin/database";
import express from "express";
import {
  createDepartment,
  deleteDepartment,
  getDepartmentById,
  getDepartmentEquipment,
  listDepartments,
  updateDepartment,
} from "./services/crud";

const router = express.Router();

function hasListControls(query: Record<string, unknown>) {
  return ["q", "limit", "offset"].some((key) =>
    Object.prototype.hasOwnProperty.call(query, key),
  );
}

router
  .get(
    "/",
    authenticate,
    asyncHandler(async (req, res) => {
      const query = hasListControls(req.query)
        ? departmentListQuerySchema.parse(req.query)
        : undefined;
      res.json(await listDepartments(query));
    }),
  )
  .post(
    "/",
    validate({
      body: createDepartmentRequestSchema,
    }),
    authenticate,
    requirePermission("departments.write"),
    asyncHandler(async (req, res) => {
      const result = await createDepartment(req.body, req.audit!);
      res.status(201).json(result);
    }),
  )
  .get(
    "/:id",
    validate({
      params: stringIdParamsSchema,
    }),
    authenticate,
    asyncHandler(async (req, res) => {
      res.json(await getDepartmentById(req.params.id));
    }),
  )
  .get(
    "/:id/pins",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const department = await prisma.department.findFirst({
        where: { id },
        select: { id: true },
      });

      if (!department) {
        throw Boom.notFound("Department not found");
      }

      res.json(
        await getRelatedPins({
          where: { departmentId: id, deletedAt: null },
          limit,
          offset,
        }),
      );
    }),
  )
  .get(
    "/:id/equipment",
    authenticate,
    asyncHandler(async (req, res) => {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      res.json(await getDepartmentEquipment(req.params.id, limit, offset));
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateDepartmentRequestSchema,
      params: stringIdParamsSchema,
    }),
    authenticate,
    requirePermission("departments.write"),
    asyncHandler(async (req, res) => {
      res.json(await updateDepartment(req.params.id, req.body, req.audit!));
    }),
  )
  .delete(
    "/:id",
    validate({
      params: stringIdParamsSchema,
    }),
    authenticate,
    requirePermission("departments.delete"),
    asyncHandler(async (req, res) => {
      await deleteDepartment(req.params.id, req.audit!);
      res.status(204).send();
    }),
  );

export default router;
