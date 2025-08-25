export interface User {
  id?: string; 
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
