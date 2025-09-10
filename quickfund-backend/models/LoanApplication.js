// models/LoanApplication.js
import mongoose from 'mongoose';

const AddressSchema = new mongoose.Schema({
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pinCode: { type: String, required: true },
});

const EmploymentSchema = new mongoose.Schema({
  employer: { type: String },
  jobTitle: { type: String },
  annualIncome: { type: Number },
  employmentType: { type: String, enum: ['full-time', 'part-time', 'self-employed', 'government', 'private'] },
  yearsEmployed: { type: Number },
});

const EducationSchema = new mongoose.Schema({
  institution: { type: String },
  degree: { type: String },
  fieldOfStudy: { type: String },
  yearOfStudy: { type: String },
  expectedGraduation: { type: String },
  feeStructure: { type: Number },
});

const OtherOccupationSchema = new mongoose.Schema({
  occupationDescription: { type: String },
  sourceOfIncome: { type: String },
  monthlyIncome: { type: Number },
});

const DocumentsSchema = new mongoose.Schema({
  aadhaarCard: { type: String },
  panCard: { type: String },
  incomeProof: { type: String },
  salarySlip: { type: String },
  bankStatement: { type: String },
  educationDocuments: { type: String },
  otherIncomeProof: { type: String },
  aadhaarKyc: { type: Boolean, default: false },
});

const PersonalInfoSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  countryCode: { type: String, default: '+91' },
  dateOfBirth: { type: Date, required: true },
  aadhaarNumber: { type: String, required: true },
  address: { type: AddressSchema, required: true },
  occupationType: { type: String, enum: ['employed', 'student', 'other'], required: true },
  employment: { type: EmploymentSchema },
  education: { type: EducationSchema },
  otherOccupation: { type: OtherOccupationSchema },
});

const LoanApplicationSchema = new mongoose.Schema({
  personalInfo: { type: PersonalInfoSchema, required: true },
  amount: { type: Number, required: true },
  purpose: { type: String, required: true },
  duration: { type: Number, required: true },
  documents: { type: DocumentsSchema },
  status: { type: String, enum: ['draft', 'submitted', 'pending', 'approved', 'rejected'], default: 'draft' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const LoanApplication = mongoose.model('LoanApplication', LoanApplicationSchema);

export default LoanApplication;