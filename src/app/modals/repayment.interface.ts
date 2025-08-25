export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  password?: string;
  details?: {
    monthlyIncome?: number;
    employmentStatus?: string;
    creditScore?: number;
    dateJoined?: string;
    address?: string;
    dob?: string;
    aadharNumber?: string;
    occupation?: string;
  };
}

export interface LoanRecord {
  id: number;
  userId: number;
  amount: number;
  purpose: string;
  duration: number;
  status: string;
}

export interface RepaymentRecord {
  id: number;
  loanId: number;
  amount: number;
  date: string;
}
