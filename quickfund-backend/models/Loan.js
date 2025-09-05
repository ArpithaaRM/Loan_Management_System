import mongoose from "mongoose";

const loanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  amount: Number,
  purpose: String,
  duration: Number,
  status: { type: String, enum: ["Active", "Closed", "Rejected"], default: "Pending" }
});

export default mongoose.model("Loan", loanSchema);
