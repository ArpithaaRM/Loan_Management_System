// controllers/loanApplication.controller.js
import LoanApplication from '../models/LoanApplication.js';

export const createLoanApplication = async (req, res) => {
  try {
    const { data } = req.body;
    const parsedData = JSON.parse(data);

    const { personalInfo, amount, purpose, duration } = parsedData;

    // Map uploaded files
    const documents = {};
    if (req.files) {
      if (req.files['aadhaarCard']) documents.aadhaarCard = req.files['aadhaarCard'][0].filename;
      if (req.files['panCard']) documents.panCard = req.files['panCard'][0].filename;
      if (req.files['incomeProof']) documents.incomeProof = req.files['incomeProof'][0].filename;
      if (req.files['salarySlip']) documents.salarySlip = req.files['salarySlip'][0].filename;
      if (req.files['bankStatement']) documents.bankStatement = req.files['bankStatement'][0].filename;
      if (req.files['educationDocuments']) documents.educationDocuments = req.files['educationDocuments'][0].filename;
      if (req.files['otherIncomeProof']) documents.otherIncomeProof = req.files['otherIncomeProof'][0].filename;
    }

    const loanApp = new LoanApplication({
      personalInfo: {
        ...personalInfo,
        dateOfBirth: new Date(personalInfo.dateOfBirth)
      },
      amount: Number(amount),
      purpose,
      duration: Number(duration),
      documents,
      status: 'submitted',
    });

    await loanApp.save();

    res.status(201).json({ success: true, loanApplication: loanApp });
  } catch (error) {
    console.error('Error creating loan application:', error);
    res.status(500).json({ success: false, message: error.message, stack: error.stack });
  }
};

export const getLoanApplicationById = async (req, res) => {
  try {
    const id = req.params.id;
    const loanApp = await LoanApplication.findById(id);
    if (!loanApp) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    res.json({ success: true, loanApplication: loanApp });
  } catch (error) {
    console.error('Error fetching loan application:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getAllLoanApplications = async (req, res) => {
  try {
    const loanApps = await LoanApplication.find();
    res.json({ success: true, loanApplications: loanApps });
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteLoanApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedApp = await LoanApplication.findByIdAndDelete(id);

    if (!deletedApp) {
      return res.status(404).json({ success: false, message: 'Loan application not found' });
    }

    res.status(200).json({ success: true, message: 'Loan application deleted successfully' });
  } catch (error) {
    console.error('Error deleting loan application:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};