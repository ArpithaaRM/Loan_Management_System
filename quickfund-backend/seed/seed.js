import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import Repayment from "../models/Repayment.js";
import User from "../models/User.js";
import Loan from "../models/Loan.js";

dotenv.config();

const seedData = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/quickfund";
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ MongoDB connected for seeding");

    // Clear old data
    await User.deleteMany();
    await Loan.deleteMany();
    await Repayment.deleteMany();
    console.log("🧹 Old data cleared");

    // Create 25 users
    const users = [];
    for (let i = 1; i <= 25; i++) {
      const hashedPassword = await bcrypt.hash(`Password${i}`, 10);

      users.push({
        name: `User ${i}`,
        email: `user${i}@example.com`,
        phone: `90000000${i.toString().padStart(2, "0")}`,
        password: hashedPassword,
        role: i === 1 ? "admin" : "user", // First user = admin
        details: {
          monthlyIncome: 30000 + i * 1000,
          employmentStatus: i % 2 === 0 ? "Employed" : "Self-Employed",
          creditScore: 650 + (i % 100),
          dateJoined: new Date(2021, i % 12, (i % 28) + 1),
          address: `City ${i}, India`,
          dob: new Date(1990 + (i % 10), i % 12, (i % 28) + 1),
          aadharNumber: `1111-2222-33${i.toString().padStart(2, "0")}`,
          occupation: i % 2 === 0 ? "Software Engineer" : "Freelancer",
        },
      });
    }

    const createdUsers = await User.insertMany(users);
    console.log("👥 Users inserted:", createdUsers.length);

    // Create loans for each user
    for (const user of createdUsers) {
      // Active Loan
      const activeLoan = await Loan.create({
        userId: user._id,
        amount: 50000 + Math.floor(Math.random() * 100000),
        purpose: "Personal Loan",
        duration: 12,
        status: "Active",
      });

      await Repayment.insertMany([
        {
          loanId: activeLoan._id,
          amount: Math.floor(activeLoan.amount / 3),
          date: new Date("2024-01-10"),
        },
        {
          loanId: activeLoan._id,
          amount: Math.floor(activeLoan.amount / 4),
          date: new Date("2024-02-10"),
        },
      ]);

      // Closed Loan
      const closedLoan = await Loan.create({
        userId: user._id,
        amount: 40000 + Math.floor(Math.random() * 60000),
        purpose: "Education Loan",
        duration: 6,
        status: "Closed",
      });

      await Repayment.insertMany([
        {
          loanId: closedLoan._id,
          amount: closedLoan.amount / 2,
          date: new Date("2023-06-10"),
        },
        {
          loanId: closedLoan._id,
          amount: closedLoan.amount / 2,
          date: new Date("2023-07-10"),
        },
      ]);

      // Rejected Loan
      await Loan.create({
        userId: user._id,
        amount: 30000 + Math.floor(Math.random() * 40000),
        purpose: "Car Loan",
        duration: 12,
        status: "Rejected",
      });
    }

    console.log("✅ Dummy data for 25 users inserted successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding data:", err.message);
    process.exit(1);
  }
};

seedData();
