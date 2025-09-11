import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getAllUsers,
  getAllLoans,
  getAllRepayments,
  getUserDetails,
  approveLoan,
  rejectLoan,
} from "../controllers/admin.controller.js";
import { getReportData, getRepaymentHistory } from "../controllers/report.admin.controller.js";
import { sendLoanEmail } from '../controllers/emailController.js';
const router = express.Router();

// Admin routes
router.get("/users", protect, getAllUsers);
router.get("/loans", protect, getAllLoans);
router.get("/repayments", protect, getAllRepayments);
router.get("/users/:userId/details", protect, getUserDetails);

// Loan approval/rejection
router.patch("/loans/:loanId/approve", protect, approveLoan);
router.patch("/loans/:loanId/reject", rejectLoan);

// Admin report routes
router.get("/reports/:reportType", protect, getReportData);
router.get("/reports/repayments/history", protect, getRepaymentHistory);

//email routes 
router.post('/send', protect, sendLoanEmail);

export default router;
