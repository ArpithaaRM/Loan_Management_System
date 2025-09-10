// seeds/seedLoanApplications.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import LoanApplication from '../models/LoanApplication';

// Resolve __dirname (since ES modules don't have it by default)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root (one folder up from seeds/)
dotenv.config({ path: path.join(__dirname, '../.env') });

console.log("Using MONGO_URI:", process.env.MONGO_URI); // Debug check

const seedData = [
  {
    personalInfo: {
      firstName: 'Ravi',
      lastName: 'Kumar',
      email: 'ravi.kumar@example.com',
      phone: '9876543210',
      countryCode: '+91',
      dateOfBirth: new Date('1990-03-15'),
      aadhaarNumber: '123412341234',
      address: {
        street: '123 MG Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400001',
      },
      occupationType: 'employed',
      employment: {
        employer: 'ABC Pvt Ltd',
        jobTitle: 'Software Engineer',
        annualIncome: 900000,
        employmentType: 'full-time',
        yearsEmployed: 3,
      },
    },
    amount: 500000,
    purpose: 'home',
    duration: 60,
    documents: { aadhaarKyc: true },
    status: 'submitted',
  },
  {
    personalInfo: {
      firstName: 'Anita',
      lastName: 'Sharma',
      email: 'anita.sharma@example.com',
      phone: '9123456789',
      countryCode: '+91',
      dateOfBirth: new Date('1998-08-20'),
      aadhaarNumber: '234523452345',
      address: {
        street: '45 Park Street',
        city: 'Kolkata',
        state: 'West Bengal',
        pinCode: '700016',
      },
      occupationType: 'student',
      education: {
        institution: 'Calcutta University',
        degree: 'BSc',
        fieldOfStudy: 'Computer Science',
        yearOfStudy: '3',
        expectedGraduation: '2024',
        feeStructure: 100000,
      },
    },
    amount: 200000,
    purpose: 'education',
    duration: 36,
    documents: { aadhaarKyc: true },
    status: 'submitted',
  },
  {
    personalInfo: {
      firstName: 'Suresh',
      lastName: 'Patel',
      email: 'suresh.patel@example.com',
      phone: '9988776655',
      countryCode: '+91',
      dateOfBirth: new Date('1985-12-05'),
      aadhaarNumber: '345634563456',
      address: {
        street: '89 MG Road',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pinCode: '380001',
      },
      occupationType: 'other',
      otherOccupation: {
        occupationDescription: 'Freelance Consultant',
        sourceOfIncome: 'Consulting Projects',
        monthlyIncome: 60000,
      },
    },
    amount: 150000,
    purpose: 'business',
    duration: 24,
    documents: { aadhaarKyc: true },
    status: 'submitted',
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(' MongoDB connected for seeding');

    await LoanApplication.deleteMany({});
    await LoanApplication.insertMany(seedData);

    console.log(' Seed data inserted successfully');
    process.exit(0);
  } catch (error) {
    console.error(' Error seeding DB:', error);
    process.exit(1);
  }
};

seedDB();