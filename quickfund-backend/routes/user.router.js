import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getUserDashboard, getUser, updateUser,  updatePassword  } from "../controllers/user.controller.js";
import { createRepayment, listByLoan, listMine, getLoanSummary} from "../controllers/repayment.controller.js";

const router = express.Router();

// User repayment routes (specific routes first)
router.get("/repayment", protect, listMine);
router.get("/loan-summary", protect, getLoanSummary);
router.post("/repayment", protect, createRepayment);

router.patch("/:id/password", protect, updatePassword);

// User profile routes (parameterized routes last)
router.get("/:userId/dashboard", protect, getUserDashboard);
router.get("/:id", protect, getUser); 
router.patch("/:id", protect, updateUser);


export default router;
