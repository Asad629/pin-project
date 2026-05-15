import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import { unscopedPrisma as publicPrisma } from "@pin/database";
import express from "express";

const router = express.Router();

router.get(
  "/pins/:id",
  asyncHandler(async (req, res) => {
    const pin = await publicPrisma.pin.findFirst({
      where: { id: req.params.id },
      select: {
        title: true,
        description: true,
        status: true,
        department: { select: { name: true, color: true, icon: true } },
        location: { select: { name: true } },
      },
    });
    if (!pin) throw Boom.notFound();
    res.json({
      data: {
        title: pin.title,
        description: pin.description,
        status: pin.status,
        departmentName: pin.department?.name,
        departmentColor: pin.department?.color,
        departmentIcon: pin.department?.icon,
        locationName: pin.location?.name,
        entityType: "pin",
      },
    });
  }),
);

router.get(
  "/equipment/:id",
  asyncHandler(async (req, res) => {
    const equipment = await publicPrisma.equipment.findFirst({
      where: { id: req.params.id },
      select: {
        name: true,
        modelName: true,
        condition: true,
        equipmentType: { select: { name: true, color: true, icon: true } },
        location: { select: { name: true } },
      },
    });
    if (!equipment) throw Boom.notFound();
    res.json({
      data: {
        title: equipment.name,
        description: equipment.modelName
          ? `Model: ${equipment.modelName}`
          : undefined,
        status: equipment.condition,
        departmentName: equipment.equipmentType?.name,
        departmentColor: equipment.equipmentType?.color,
        departmentIcon: equipment.equipmentType?.icon,
        locationName: equipment.location?.name,
        entityType: "equipment",
      },
    });
  }),
);

router.get(
  "/incidents/:id",
  asyncHandler(async (req, res) => {
    const incident = await publicPrisma.incident.findFirst({
      where: { id: req.params.id },
      select: {
        title: true,
        description: true,
        status: true,
        incidentType: true,
        location: { select: { name: true } },
      },
    });
    if (!incident) throw Boom.notFound();
    res.json({
      data: {
        title: incident.title,
        description: incident.description,
        status: incident.status,
        departmentName: incident.incidentType,
        locationName: incident.location?.name,
        entityType: "incident",
      },
    });
  }),
);

router.get(
  "/locations/:id",
  asyncHandler(async (req, res) => {
    const location = await publicPrisma.locations.findFirst({
      where: { id: req.params.id },
      select: {
        name: true,
        building: true,
      },
    });
    if (!location) throw Boom.notFound();
    res.json({
      data: {
        title: location.name,
        description: location.building
          ? `Building ${location.building}`
          : undefined,
        locationName: location.building,
        entityType: "location",
      },
    });
  }),
);

router.get(
  "/groups/:id",
  asyncHandler(async (req, res) => {
    const group = await publicPrisma.pinGroup.findFirst({
      where: { id: req.params.id },
      select: {
        title: true,
        description: true,
      },
    });
    if (!group) throw Boom.notFound();
    res.json({
      data: {
        title: group.title,
        description: group.description,
        entityType: "group",
      },
    });
  }),
);

export default router;
