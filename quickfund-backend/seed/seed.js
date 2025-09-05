import mongoose from "mongoose";
import dotenv from "dotenv";

import Repayment from "../models/Repayment.js";
import User from "../models/User.js";
import Loan from "../models/Loan.js";

dotenv.config();

const seedData = async () => {
  try {
    // Direct DB connection here
    const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/quickfund";
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ MongoDB connected for seeding");

    console.log("🧹 Clearing old data...");
    await User.deleteMany();
    await Loan.deleteMany();
    await Repayment.deleteMany();

    console.log("🌱 Inserting dummy data...");

    // --- Users ---
    const users = await User.insertMany([
      {
        name: "Chethan Kumar",
        email: "chethan@example.com",
        phone: "9876543210",
        password: "hashedpassword1",
        role: "user",
        details: {
          monthlyIncome: 50000,
          employmentStatus: "Employed",
          creditScore: 750,
          dateJoined: new Date("2022-01-15"),
          address: "Bangalore, India",
          dob: new Date("1995-06-20"),
          aadharNumber: "1234-5678-9101",
          occupation: "Software Engineer",
        },
      },
      {
        name: "Anjali Sharma",
        email: "anjali@example.com",
        phone: "9123456789",
        password: "hashedpassword2",
        role: "user",
        details: {
          monthlyIncome: 60000,
          employmentStatus: "Self-Employed",
          creditScore: 720,
          dateJoined: new Date("2021-08-10"),
          address: "Delhi, India",
          dob: new Date("1992-11-05"),
          aadharNumber: "5678-1234-9101",
          occupation: "Freelancer",
        },
      },
      {
        name: "Admin User",
        email: "admin@example.com",
        phone: "9000000000",
        password: "hashedpassword3",
        role: "admin",
        details: {
          monthlyIncome: 100000,
          employmentStatus: "Employed",
          creditScore: 800,
          dateJoined: new Date("2020-05-01"),
          address: "Mumbai, India",
          dob: new Date("1988-03-12"),
          aadharNumber: "9999-8888-7777",
          occupation: "Admin",
        },
      },
    ]);

    const [chethan, anjali] = users;

    // Chethan → Active Loan
    const chethanActiveLoan = await Loan.create({
      userId: chethan._id,
      amount: 100000,
      purpose: "Car Loan",
      duration: 12,
      status: "Active",
    });

    await Repayment.insertMany([
      { loanId: chethanActiveLoan._id, amount: 20000, date: new Date("2023-01-10") },
      { loanId: chethanActiveLoan._id, amount: 30000, date: new Date("2023-02-10") },
    ]);

    // Chethan → Closed Loan
    const chethanClosedLoan = await Loan.create({
      userId: chethan._id,
      amount: 50000,
      purpose: "Education Loan",
      duration: 6,
      status: "Closed",
    });

    await Repayment.insertMany([
      { loanId: chethanClosedLoan._id, amount: 25000, date: new Date("2022-06-10") },
      { loanId: chethanClosedLoan._id, amount: 25000, date: new Date("2022-07-10") },
    ]);

    // Anjali → Active Loan
    const anjaliActiveLoan = await Loan.create({
      userId: anjali._id,
      amount: 200000,
      purpose: "Home Renovation",
      duration: 24,
      status: "Active",
    });

    await Repayment.insertMany([
      { loanId: anjaliActiveLoan._id, amount: 50000, date: new Date("2023-03-15") },
      { loanId: anjaliActiveLoan._id, amount: 40000, date: new Date("2023-04-15") },
    ]);

    // Anjali → Closed Loan
    const anjaliClosedLoan = await Loan.create({
      userId: anjali._id,
      amount: 80000,
      purpose: "Personal Loan",
      duration: 8,
      status: "Closed",
    });

    await Repayment.insertMany([
      { loanId: anjaliClosedLoan._id, amount: 40000, date: new Date("2022-09-10") },
      { loanId: anjaliClosedLoan._id, amount: 40000, date: new Date("2022-10-10") },
    ]);

    console.log("✅ Dummy data inserted successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding data:", err.message);
    process.exit(1);
  }
};

seedData();
