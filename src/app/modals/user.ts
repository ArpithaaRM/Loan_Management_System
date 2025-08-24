export interface User {
  id?: string; 
  name: string;
  email: string;
  phone: string;
  password: string;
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
