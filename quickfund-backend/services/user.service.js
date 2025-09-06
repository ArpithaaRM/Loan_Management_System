import User from "../models/User.js";
import Loan from "../models/Loan.js";

export const getUserDashboard = async (userId) => {
  const user = await User.findById(userId).select("-password");

  const loansWithRepayments = await Loan.aggregate([
    { $match: { userId: user._id } },
    {
      $lookup: {
        from: "repayments",
        localField: "_id",
        foreignField: "loanId",
        as: "repayments"
      }
    },
    {
      $addFields: {
        totalRepaid: { $sum: "$repayments.amount" },
        outstandingBalance: { $subtract: ["$amount", { $sum: "$repayments.amount" }] }
      }
    }
  ]);

  const activeLoans = loansWithRepayments.filter(l => l.status === "Active");
  const recentLoan = loansWithRepayments[loansWithRepayments.length - 1];
  const totalRepaid = loansWithRepayments.reduce((sum, l) => sum + l.totalRepaid, 0);
  const outstandingBalance = loansWithRepayments.reduce((sum, l) => sum + l.outstandingBalance, 0);

  return {
    user,
    loans: loansWithRepayments,
    activeLoans,
    recentLoan,
    totalRepaid,
    outstandingBalance
  };
};

export const getUserById = async (id) => {
  return await User.findById(id);
};

export const updateUser = async (id, updates) => {
  return await User.findByIdAndUpdate(id, updates, { new: true });
};