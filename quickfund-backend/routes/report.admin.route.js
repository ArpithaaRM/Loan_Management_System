import express from 'express';
import { getReportData, getRepaymentHistory } from '../controllers/report.admin.controller.js';

const router = express.Router();

// GET /reports/:reportType - returns one report
router.get('/:reportType', getReportData);

// GET /reports/repayments/history - returns repayment history with filters
router.get('/repayments/history', getRepaymentHistory);

export default router;
