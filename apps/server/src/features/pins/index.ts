import express from "express";
import followersRouter from "./followers";
import groupsRouter from "./groups";
import imageAnalysisRouter from "./image-analysis";
import pinsRouter from "./pins";
import tagsRouter from "./tags";

const router = express.Router();

router.use("/", followersRouter);
router.use("/groups", groupsRouter);
router.use("/", pinsRouter);
router.use("/", tagsRouter);
router.use("/", imageAnalysisRouter);

export default router;
