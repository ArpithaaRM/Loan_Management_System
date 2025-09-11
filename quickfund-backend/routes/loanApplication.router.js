// routes/loanApplication.router.js
import express from 'express';
import upload from '../middleware/upload.middleware.js';
import { protect } from "../middleware/auth.middleware.js";
import { createLoanApplication, getLoanApplicationById, getAllLoanApplications,deleteLoanApplication } from '../controllers/loanApplication.controller.js';

const router = express.Router();

const uploadFields = upload.fields([
  { name: 'aadhaarCard', maxCount: 1 },
  { name: 'panCard', maxCount: 1 },
]);

router.post('/', uploadFields, protect, createLoanApplication);
router.get('/:id', protect, getLoanApplicationById);
router.get('/', protect, getAllLoanApplications); 
router.delete('/:id', protect, deleteLoanApplication);
export default router;