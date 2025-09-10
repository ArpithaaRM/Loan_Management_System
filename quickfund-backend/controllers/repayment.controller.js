import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Loan from "../models/Loan.js";
import Repayment from "../models/Repayment.js";

// Helper to compute total paid for a loan
const computeTotalPaidForLoan = async (loanId) => {
	const result = await Repayment.aggregate([
		{ $match: { loanId: new mongoose.Types.ObjectId(loanId) } },
		{ $group: { _id: "$loanId", total: { $sum: "$amount" } } }
	]);
	return result.length > 0 ? result[0].total : 0;
};

// POST /users/repayment or /loans/:loanId/repayments
export const createRepayment = asyncHandler(async (req, res) => {
	const user = req.user;
	let { loanId, amount } = req.body || {};

	// Support path param loanId for /loans/:loanId/repayments and legacy /loan/:loanId/pay
	if (!loanId && req.params?.loanId) {
		loanId = req.params.loanId;
	}

	if (!loanId || amount === undefined || amount === null) {
		return res.status(400).json({ message: "loanId and amount are required" });
	}

	amount = Number(amount);
	if (!Number.isFinite(amount) || amount <= 0) {
		return res.status(400).json({ message: "amount must be a positive number" });
	}

	const loan = await Loan.findById(loanId);
	if (!loan) {
		return res.status(404).json({ message: "Loan not found" });
	}

	// Authorization: non-admins can only pay their own loans
	const isAdmin = user?.role === "admin";
	if (!isAdmin && String(loan.userId) !== String(user._id)) {
		return res.status(403).json({ message: "Not authorized to repay this loan" });
	}

	if (loan.status && loan.status.toLowerCase() === "closed") {
		return res.status(409).json({ message: "Loan is already closed" });
	}

	const totalPaid = await computeTotalPaidForLoan(loan._id);
	const outstanding = Number(loan.amount) - Number(totalPaid);
	if (amount > outstanding + 1e-6) {
		return res.status(409).json({ message: "Repayment exceeds outstanding amount" });
	}

	const repayment = await Repayment.create({
		loanId: loan._id,
		amount,
		date: new Date()
	});

	// If fully paid, close the loan
	const newTotalPaid = totalPaid + amount;
	if (newTotalPaid >= Number(loan.amount) - 1e-6) {
		loan.status = "Closed";
		await loan.save();
	}

	return res.status(201).json({
		id: String(repayment._id),
		loanId: String(repayment.loanId),
		amount: repayment.amount,
		date: repayment.date.toISOString()
	});
});

// GET /loans/:loanId/repayments or legacy /loan/:loanId
export const listByLoan = asyncHandler(async (req, res) => {
	const user = req.user;
	const { loanId } = req.params;

	const loan = await Loan.findById(loanId);
	if (!loan) {
		return res.status(404).json({ message: "Loan not found" });
	}

	const isAdmin = user?.role === "admin";
	if (!isAdmin && String(loan.userId) !== String(user._id)) {
		return res.status(403).json({ message: "Not authorized to view repayments for this loan" });
	}

	const repayments = await Repayment.find({ loanId: loan._id }).sort({ date: 1 });
	return res.json(
		repayments.map(r => ({
			id: String(r._id),
			loanId: String(r.loanId),
			amount: r.amount,
			date: r.date.toISOString()
		}))
	);
});

// GET /users/repayment or legacy /me
export const listMine = asyncHandler(async (req, res) => {
	const user = req.user;

	// find user's loans
	const loans = await Loan.find({ userId: user._id }).select({ _id: 1 });
	const loanIds = loans.map(l => l._id);
	if (loanIds.length === 0) {
		return res.json([]);
	}

	const repayments = await Repayment.find({ loanId: { $in: loanIds } }).sort({ date: 1 });
	return res.json(
		repayments.map(r => ({
			id: String(r._id),
			loanId: String(r.loanId),
			amount: r.amount,
			date: r.date.toISOString()
		}))
	);
});

// GET /users/loan-summary - return current user's loans and repayments
export const getLoanSummary = asyncHandler(async (req, res) => {
	const user = req.user;
	const loans = await Loan.find({ userId: user._id });
	const loanIds = loans.map(l => l._id);
	const repayments = loanIds.length
		? await Repayment.find({ loanId: { $in: loanIds } }).sort({ date: 1 })
		: [];

	return res.json({
		loans: loans.map(l => ({
			id: String(l._id),
			userId: String(l.userId),
			amount: l.amount,
			purpose: l.purpose,
			duration: l.duration,
			status: l.status
		})),
		repayments: repayments.map(r => ({
			id: String(r._id),
			loanId: String(r.loanId),
			amount: r.amount,
			date: r.date.toISOString()
		}))
	});
});
