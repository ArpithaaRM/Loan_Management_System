import express from "express";
import cors from "cors";

import userRoutes from "./routes/user.router.js";
import adminRoutes from "./routes/admin.router.js";
import repaymentRoutes from "./routes/repayment.router.js";
import reportRoutes from "./routes/report.admin.route.js";
import emailRoutes from './routes/emailRoutes.js';

const app = express();

app.use(express.json());
app.use(cors());

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/repayments", repaymentRoutes);
app.use("/api/reports", reportRoutes);
app.use('/api/email', emailRoutes);

export default app;
