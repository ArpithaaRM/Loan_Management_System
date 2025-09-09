

import express from 'express';
import { sendLoanEmail } from '../controllers/emailController.js';

const router = express.Router();

router.post('/send', sendLoanEmail);

export default router;
