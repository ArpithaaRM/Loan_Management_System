import express from "express";
import { getUserDashboard } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/:userId/dashboard", getUserDashboard);

export default router;
