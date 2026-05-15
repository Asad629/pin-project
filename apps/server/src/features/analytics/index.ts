import express from "express";
import analyticsRouter from "./analytics";

const router = express.Router();

router.use("/", analyticsRouter);

export default router;
