import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  phone: String,
  password: String,  // hashed
  role: { type: String, enum: ["user", "admin"], default: "user" },
  details: {
    monthlyIncome: Number,
    employmentStatus: String,
    creditScore: Number,
    dateJoined: Date,
    address: String,
    dob: Date,
    aadharNumber: String,
    occupation: String
  }
});

export default mongoose.model("User", userSchema);
