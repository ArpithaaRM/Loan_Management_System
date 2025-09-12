import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getUserDashboard, getUser, updateUser,  updatePassword  } from "../controllers/user.controller.js";
import { createRepayment, listByLoan, listMine, getLoanSummary} from "../controllers/repayment.controller.js";
import { createLoanApplication, getLoanApplicationById, getLoanApplications, updateLoanApplication } from "../controllers/loanApplication.controller.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

const uploadFields = upload.fields([
  { name: 'aadhaarCard', maxCount: 1 },
  { name: 'panCard', maxCount: 1 },
]);

// User repayment routes (specific routes first)
router.get("/repayment", protect, listMine);
router.get("/loan-summary", protect, getLoanSummary);
router.post("/repayment", protect, createRepayment);

router.patch("/:id/password", protect, updatePassword);

router.post("/loan-applications", protect,  uploadFields, createLoanApplication);
router.get("/loan-applications", protect, getLoanApplications);
router.get("/loan-applications/:loanId", protect, getLoanApplicationById);
router.patch("/loan-applications/:loanId", protect, updateLoanApplication);


// User profile routes (parameterized routes last)
router.get("/:userId/dashboard", protect, getUserDashboard);
router.get("/:id", protect, getUser); 
router.patch("/:id", protect, updateUser);


export default router;
