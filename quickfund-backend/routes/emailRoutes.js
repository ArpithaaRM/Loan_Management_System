
import { protect } from "../middleware/auth.middleware.js";
import express from 'express';
import { sendLoanEmail } from '../controllers/emailController.js';

const router = express.Router();

router.post('/send', protect, sendLoanEmail);

export default router;
