// user.interface.ts
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  details: {
    monthlyIncome: number;
    employmentStatus: string;
    creditScore: number;
    dateJoined: string;
    address: string;
    dob: string;
    aadharNumber: string;
    occupation: string;
  };
}

// loan.interface.ts
export interface Loan {
  id: string;
  userId: string;
  amount: number;
  purpose: string;
  duration: number;
  status: string;
}

// repayment.interface.ts
export interface Repayment {
  id: string;
  loanId: number;
  amount: number;
  date: string;
}

// loan-application.interface.ts
export interface LoanApplication {
  id: string;
  userId: string;
  customer: string;
  email: string;
  phone: string;
  amount: number;
  purpose: string;
  duration: number;
  status: string;
  date: string;
  riskLevel: string;
  creditScore: number;
  monthlyIncome: number;
  employmentStatus: string;
  occupation: string;
}

// user-details.interface.ts
export interface UserDetails {
  user: User;
  loans: Loan[];
  repayments: Repayment[];
  totalLoaned: number;
  totalRepaid: number;
  activeLoans: number;
  completedLoans: number;
}