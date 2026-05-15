import express from "express";
import notificationsRouter from "./notifications";

const router = express.Router();

router.use("/", notificationsRouter);

export default router;
