import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { User, Loan, Repayment, LoanApplication, UserDetails  } from '../modals/adminApprovalModels';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getAllLoans(): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.apiUrl}/loans`);
  }

  getAllRepayments(): Observable<Repayment[]> {
    return this.http.get<Repayment[]>(`${this.apiUrl}/repayments`);
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUserById(userId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`);
  }

  getLoansByUserId(userId: string): Observable<Loan[]> {
    return this.getAllLoans().pipe(
      map(loans => loans.filter(loan => loan.userId === userId))
    );
  }

  getRepaymentsByLoanIds(loanIds: string[]): Observable<Repayment[]> {
    return this.getAllRepayments().pipe(
      map(repayments => repayments.filter(repayment => 
        loanIds.includes(repayment.loanId.toString())
      ))
    );
  }

  getUserDetails(userId: string): Observable<UserDetails> {
    return forkJoin({
      user: this.getUserById(userId),
      allLoans: this.getAllLoans(),
      allRepayments: this.getAllRepayments()
    }).pipe(
      map(({ user, allLoans, allRepayments }) => {
        const userLoans = allLoans.filter(loan => loan.userId === userId);
        const loanIds = userLoans.map(loan => loan.id);
        const userRepayments = allRepayments.filter(repayment => 
          loanIds.includes(repayment.loanId.toString())
        );

        const totalLoaned = userLoans.reduce((sum, loan) => sum + loan.amount, 0);
        const totalRepaid = userRepayments.reduce((sum, repayment) => sum + repayment.amount, 0);
        const activeLoans = userLoans.filter(loan => loan.status === 'Active').length;
        const completedLoans = userLoans.filter(loan => loan.status === 'Closed').length;

        return {
          user,
          loans: userLoans,
          repayments: userRepayments,
          totalLoaned,
          totalRepaid,
          activeLoans,
          completedLoans
        };
      })
    );
  }

  // Convert existing loan data to application format for the approvals component
  getLoanApplications(): Observable<LoanApplication[]> {
    return forkJoin({
      users: this.getAllUsers(),
      loans: this.getAllLoans()
    }).pipe(
      map(({ users, loans }) => {
        return loans.map(loan => {
          const user = users.find(u => u.id === loan.userId);
          if (!user) return null;

          // Calculate risk level based on credit score and income
          let riskLevel = 'Medium';
          if (user.details.creditScore >= 750 && user.details.monthlyIncome >= 40000) {
            riskLevel = 'Low';
          } else if (user.details.creditScore < 650 || user.details.monthlyIncome < 25000) {
            riskLevel = 'High';
          }

          // Convert loan status to application status - CORRECTED MAPPING
          let applicationStatus = 'pending';
          if (loan.status === 'Active') {
            applicationStatus = 'active';
          } else if (loan.status === 'Closed') {
            applicationStatus = 'approved';
          } else if (loan.status === 'Rejected') {
            applicationStatus = 'rejected';
          } else if (loan.status === 'Pending') {
            applicationStatus = 'pending';
          }

          return {
            id: loan.id,
            userId: user.id,
            customer: user.name,
            email: user.email,
            phone: user.phone,
            amount: loan.amount,
            purpose: loan.purpose,
            duration: loan.duration,
            status: applicationStatus,
            date: user.details.dateJoined || new Date().toISOString().split('T')[0],
            riskLevel,
            creditScore: user.details.creditScore,
            monthlyIncome: user.details.monthlyIncome,
            employmentStatus: user.details.employmentStatus,
            occupation: user.details.occupation
          } as LoanApplication;
        }).filter(app => app !== null) as LoanApplication[];
      })
    );
  }

  approveApplication(applicationId: string): Observable<any> {
    // Update loan status to Active when approved
    const loan = { status: 'Active' };
    return this.http.patch(`${this.apiUrl}/loans/${applicationId}`, loan);
  }

  rejectApplication(applicationId: string): Observable<any> {
    // Update loan status to Rejected when rejected
    const loan = { status: 'Rejected' };
    return this.http.patch(`${this.apiUrl}/loans/${applicationId}`, loan);
  }
}