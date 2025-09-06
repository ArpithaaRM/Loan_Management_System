import express from "express";
import {
  getAllUsers,
  getAllLoans,
  getAllRepayments,
  getUserDetails,
  approveLoan,
  rejectLoan,
} from "../controllers/admin.controller.js";

const router = express.Router();

// Admin routes
router.get("/users", getAllUsers);
router.get("/loans", getAllLoans);
router.get("/repayments", getAllRepayments);
router.get("/users/:userId/details", getUserDetails);

// Loan approval/rejection
router.patch("/loans/:loanId/approve", approveLoan);
router.patch("/loans/:loanId/reject", rejectLoan);

export default router;
