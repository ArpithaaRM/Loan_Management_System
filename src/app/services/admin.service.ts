import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { User, Loan, Repayment, LoanApplication, UserDetails } from '../modals/adminApprovalModels';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  // ✅ Use backend API, not json-server
  private apiUrl = 'http://localhost:5000/api/admin';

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

  getUserDetails(userId: string): Observable<UserDetails> {
    return this.http.get<UserDetails>(`${this.apiUrl}/users/${userId}/details`);
  }

  approveApplication(loanId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/loans/${loanId}/approve`, {});
  }

  rejectApplication(loanId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/loans/${loanId}/reject`, {});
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

  // Convert to LoanApplication (for approvals UI)
  getLoanApplications(): Observable<LoanApplication[]> {
    return forkJoin({
      users: this.getAllUsers(),
      loans: this.getAllLoans()
    }).pipe(
      map(({ users, loans }) => {
        return loans.map(loan => {
          const user = users.find(u => u.id === loan.userId); 
          if (!user) return null;

          // Risk level
          let riskLevel = 'Medium';
          if (user.details.creditScore >= 750 && user.details.monthlyIncome >= 40000) {
            riskLevel = 'Low';
          } else if (user.details.creditScore < 650 || user.details.monthlyIncome < 25000) {
            riskLevel = 'High';
          }

          // Map status to application status
          let applicationStatus = 'pending';
          if (loan.status === 'Active') applicationStatus = 'active';
          if (loan.status === 'Closed') applicationStatus = 'approved';
          if (loan.status === 'Rejected') applicationStatus = 'rejected';
          if (loan.status === 'Pending') applicationStatus = 'pending';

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
}
