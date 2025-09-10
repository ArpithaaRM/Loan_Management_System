// Updated interfaces for adminApprovalModels.ts

export interface User {
  id: string; // mapped from _id
  _id?: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  role: string;
  details: {
    monthlyIncome: number;
    employmentStatus: string;
    creditScore: number;
    dateJoined: string;
    address?: string;
    dob?: string;
    aadharNumber?: string;
    occupation: string;
  };
}

export interface Loan {
  id: string; // mapped from _id
  _id?: string;
  userId: string;
  amount: number;
  purpose: string;
  duration: number;
  status: string; // 'Active', 'Closed', 'Pending', 'Rejected'
  repayments?: Repayment[]; // Optional, as loans API includes this
  totalRepaid?: number; // Optional, as loans API includes this
  outstandingBalance?: number; // Optional, as loans API includes this
}

export interface Repayment {
  id: string; // mapped from _id
  _id?: string;
  loanId: string;
  amount: number;
  date: string;
}

export interface LoanApplication {
  id: string;
  userId: string;
  customer: string;
  email: string;
  phone: string;
  amount: number;
  purpose: string;
  duration: number;
  status: 'pending' | 'approved' | 'rejected' | 'active';
  date: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  creditScore: number;
  monthlyIncome: number;
  employmentStatus: string;
  occupation: string;
  outstandingBalance?: number; // NEW: Add this for email functionality
}

export interface UserDetails {
  user: User;
  loans: Loan[];
  repayments: Repayment[];
  totalLoaned: number;
  totalRepaid: number;
  activeLoans: number;
  completedLoans: number;
  rejectedLoans: number;
}