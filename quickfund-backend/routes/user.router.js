import express from "express";
import { getUserDashboard, getUser, updateUser } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/:userId/dashboard", getUserDashboard);
router.get("/:id", getUser); 
router.patch("/:id", updateUser);

export default router;
