import express from "express";
import mediaRouter from "./media";

const router = express.Router();

router.use("/", mediaRouter);

export default router;
