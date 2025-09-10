// routes/loanApplication.router.js
import express from 'express';
import upload from '../middleware/upload.middleware.js';
import { createLoanApplication, getLoanApplicationById, getAllLoanApplications,deleteLoanApplication } from '../controllers/loanApplication.controller.js';

const router = express.Router();

const uploadFields = upload.fields([
  { name: 'aadhaarCard', maxCount: 1 },
  { name: 'panCard', maxCount: 1 },
]);

router.post('/', uploadFields, createLoanApplication);
router.get('/:id', getLoanApplicationById);
router.get('/', getAllLoanApplications); 
router.delete('/:id', deleteLoanApplication);
export default router;