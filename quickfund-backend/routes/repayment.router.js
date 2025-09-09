import express from "express";
import { auth } from "../middleware/auth.js";
import { createRepayment, listByLoan, listMine } from "../controllers/repayment.controller.js";

const router = express.Router();

// User-scoped repayment routes
// GET /api/users/repayment - list my repayments across all my loans
router.get("/users/repayment", auth, listMine);
// POST /api/users/repayment - create a repayment (loanId in body)
router.post("/users/repayment", auth, createRepayment);

// Loan-scoped routes (optional, still useful and standard)
router.get("/loans/:loanId/repayments", auth, listByLoan);
router.post("/loans/:loanId/repayments", auth, createRepayment);

// Legacy routes (kept for backward compatibility)
router.get("/loan/:loanId", auth, listByLoan);
router.get("/me", auth, listMine);
router.post("/loan/:loanId/pay", auth, createRepayment);

export default router;


