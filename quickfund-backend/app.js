import express from "express";
import cors from "cors";
import path from "path";

import userRoutes from "./routes/user.router.js";
import adminRoutes from "./routes/admin.router.js";
import repaymentRoutes from "./routes/repayment.router.js";
import reportRoutes from "./routes/report.admin.route.js";
import emailRoutes from './routes/emailRoutes.js';
import loanApplicationRoutes from './routes/loanApplication.router.js';
import authRoutes from "./routes/auth.router.js";


const app = express();

app.use(express.json());
app.use(cors());

app.use("/api", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/repayments", repaymentRoutes);
app.use("/api/reports", reportRoutes);
app.use('/api/email', emailRoutes);
app.use("/api/loan-applications", loanApplicationRoutes);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

export default app;
