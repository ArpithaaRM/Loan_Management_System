import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getUserDashboard, getUser, updateUser } from "../controllers/user.controller.js";
import { createRepayment, listByLoan, listMine, getLoanSummary } from "../controllers/repayment.controller.js";

const router = express.Router();

// User repayment routes (specific routes first)
router.get("/repayment", protect, listMine);
router.get("/loan-summary", protect, getLoanSummary);
router.post("/repayment", protect, createRepayment);

// User profile routes (parameterized routes last)
router.get("/:userId/dashboard", getUserDashboard);
router.get("/:id", getUser); 
router.patch("/:id", updateUser);

export default router;
