import express from "express";
import assignmentsRouter from "./assignments";
import mediaRouter from "./media";
import categoriesRouter from "./pinCategories";
import projectRouter from "./project";

const router = express.Router();

router.use("/:projectId/pinCategories", categoriesRouter);
router.use("/:projectId/assignments", assignmentsRouter);
router.use("/:projectId/media", mediaRouter);
router.use("/", projectRouter);

export default router;
