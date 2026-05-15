import createNotesRouter from "@/features/notes";
import express from "express";
import equipmentRouter from "./equipment";
import equipmentTypesRouter from "./equipment-types";
import manufacturersRouter from "./manufacturers";

const router = express.Router();

router.use("/types", equipmentTypesRouter);
router.use("/manufacturers", manufacturersRouter);
router.use("/", createNotesRouter("equipment"));
router.use("/", equipmentRouter);

export default router;
