import express from "express";
import departmentRouter from "./department";

const router = express.Router();

router.use("/", departmentRouter);

export default router;
