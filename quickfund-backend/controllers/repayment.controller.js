import {
  createRepaymentService,
  getRepaymentsByLoanService,
  getRepaymentsByUserService,
} from "../services/repayment.service.js";

export const createRepayment = async (req, res) => {
  try {
    const loanId = req.params.loanId || req.body.loanId;
    const { amount, date } = req.body;
    const repayment = await createRepaymentService({ loanId, user: req.user, amount, date });
    res.status(201).json(repayment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const listByLoan = async (req, res) => {
  try {
    const { loanId } = req.params;
    const repayments = await getRepaymentsByLoanService({ loanId, user: req.user });
    res.json(repayments);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const listMine = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const repayments = await getRepaymentsByUserService({ userId });
    res.json(repayments);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


