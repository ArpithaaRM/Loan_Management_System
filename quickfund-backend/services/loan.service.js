import Loan from "../models/Loan.js";
import User from "../models/User.js";

const mapUserDetails = (personalInfo) => ({
  firstName: personalInfo.firstName,
  lastName: personalInfo.lastName,
  dob: personalInfo.dateOfBirth ? new Date(personalInfo.dateOfBirth) : null,
  aadharNumber: personalInfo.aadharNumber,
  countryCode: personalInfo.countryCode,
  occupation: personalInfo.occupationType,
  addressDetails: personalInfo.address,
  employment: personalInfo.employment,
  education: personalInfo.education,
  otherOccupation: personalInfo.otherOccupation,
  email: personalInfo.email,
  phone: personalInfo.phone,
});

export const createLoan = async (userId, frontendData, files) => {
  const personalInfo = frontendData.personalInfo;

  const userDetails = mapUserDetails(personalInfo);
  userDetails.creditScore = calculateCreditScore(userDetails);

  // Update user details first
  await User.findByIdAndUpdate(userId, {
    $set: { details: mapUserDetails(personalInfo) },
  });

  // Prepare documents (store filename + path if file exists)
  const documents = {
    aadhaarKyc: frontendData.documents?.aadhaarKyc || false,
    aadhaarCard: files?.aadhaarCard
      ? {
          filename: files.aadhaarCard[0].filename,
          path: files.aadhaarCard[0].path,
        }
      : null,
    panCard: files?.panCard
      ? {
          filename: files.panCard[0].filename,
          path: files.panCard[0].path,
        }
      : null,
  };

  // Create loan entry
  const loan = await Loan.create({
    userId,
    amount: frontendData.amount,
    purpose: frontendData.purpose,
    duration: Number(frontendData.duration),
    status: frontendData.status || "Pending",
    documents,
  });

  return loan;
};

// Get single loan
export const getLoanById = async (userId, loanId) => {
  return await Loan.findOne({ _id: loanId, user: userId });
};

// Update loan + user details
export const updateLoan = async (userId, loanId, frontendData) => {
  const personalInfo = frontendData.personalInfo;

  // Update User details
  await User.findByIdAndUpdate(userId, {
    $set: { details: mapUserDetails(personalInfo) },
  });

  // Update Loan
  const updatedLoan = await Loan.findOneAndUpdate(
    { _id: loanId, user: userId },
    {
      $set: {
        amount: frontendData.amount,
        purpose: frontendData.purpose,
        duration: Number(frontendData.duration),
        documents: frontendData.documents,
        status: frontendData.status || "Pending",
      },
    },
    { new: true }
  );

  return updatedLoan;
};

// Utility to calculate a simple credit score
const calculateCreditScore = (details) => {
  let score = 300; // minimum credit score

  // Base income factor
  const income =
    details.employment?.annualIncome ||
    details.otherOccupation?.monthlyIncome * 12 ||
    0;
  if (income > 100000) score += 300; // high income
  else if (income > 50000) score += 200; // medium income
  else if (income > 20000) score += 100; // low income

  // Employment stability
  if (details.employment) {
    if (details.employment.yearsEmployed >= 5) score += 200;
    else if (details.employment.yearsEmployed >= 2) score += 100;
  } else if (details.otherOccupation) {
    if (details.otherOccupation.monthlyIncome) score += 50;
  }

  // Occupation type adjustment
  if (details.occupation === "Salaried") score += 100;
  else if (details.occupation === "Business") score += 50;

  // Cap credit score at 900
  return Math.min(score, 900);
};
