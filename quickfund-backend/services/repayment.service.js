import Repayment from "../models/Repayment.js";
import Loan from "../models/Loan.js";

/**
 * Create a repayment (record a payment) for a loan
 */
export const createRepaymentService = async ({ loanId, user, amount, date }) => {
  if (!amount || amount <= 0) throw new Error("Amount must be greater than 0");

  const loan = await Loan.findById(loanId);
  if (!loan) throw new Error("Loan not found");

  const isAdmin = user?.role === "admin";
  if (!isAdmin && String(loan.userId) !== String(user?.id || user?._id)) {
    throw new Error("Not authorized to pay this loan");
  }

  const repayment = await Repayment.create({
    loanId,
    amount,
    date: date ? new Date(date) : new Date(),
  });

  return repayment;
};

/**
 * List repayments for a specific loan
 */
export const getRepaymentsByLoanService = async ({ loanId, user }) => {
  const loan = await Loan.findById(loanId).lean();
  if (!loan) throw new Error("Loan not found");

  const isAdmin = user?.role === "admin";
  if (!isAdmin && String(loan.userId) !== String(user?.id || user?._id)) {
    throw new Error("Not authorized to view this loan's repayments");
  }

  return await Repayment.find({ loanId }).sort({ date: -1 });
};

/**
 * List repayments for the authenticated user
 */
export const getRepaymentsByUserService = async ({ userId }) => {
  const userLoans = await Loan.find({ userId }).select({ _id: 1 }).lean();
  const loanIds = userLoans.map((l) => l._id);
  if (loanIds.length === 0) return [];

  return await Repayment.find({ loanId: { $in: loanIds } }).sort({ date: -1 });
};


