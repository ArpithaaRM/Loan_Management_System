import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { createRepayment, listByLoan, listMine } from "../controllers/repayment.controller.js";

const router = express.Router();

// User-scoped repayment routes
// GET /api/users/repayment - list my repayments across all my loans
router.get("/users/repayment", protect, listMine);
// POST /api/users/repayment - create a repayment (loanId in body)
router.post("/users/repayment", protect, createRepayment);

// Loan-scoped routes (optional, still useful and standard)
router.get("/loans/:loanId/repayments", protect, listByLoan);
router.post("/loans/:loanId/repayments", protect, createRepayment);

// Legacy routes (kept for backward compatibility)
router.get("/loan/:loanId", protect, listByLoan);
router.get("/me", protect, listMine);
router.post("/loan/:loanId/pay", protect, createRepayment);

export default router;


