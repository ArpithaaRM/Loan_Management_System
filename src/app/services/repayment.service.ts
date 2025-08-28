import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, forkJoin } from 'rxjs';
import { UserProfile, LoanRecord, RepaymentRecord } from '../modals/repayment.interface';

@Injectable({ providedIn: 'root' })
export class RepaymentService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.baseUrl}/users`);
  }

  getLoans(): Observable<LoanRecord[]> {
    return this.http.get<LoanRecord[]>(`${this.baseUrl}/loans`);
  }

  getRepayments(): Observable<RepaymentRecord[]> {
    return this.http.get<RepaymentRecord[]>(`${this.baseUrl}/repayments`);
  }

  // Create a new repayment
  createRepayment(repaymentData: Omit<RepaymentRecord, 'id' | 'date'>): Observable<RepaymentRecord> {
    // Generate a unique ID and current date for the repayment
    const newRepayment: RepaymentRecord = {
      ...repaymentData,
      id: Date.now().toString(), // Simple ID generation
      date: new Date().toISOString().split('T')[0] // Format: YYYY-MM-DD
    };
    
    return this.http.post<RepaymentRecord>(`${this.baseUrl}/repayments`, newRepayment);
  }

  // Get a user's loans and repayments merged
  getUserLoanSummary(userId: string): Observable<{ loans: LoanRecord[]; repayments: RepaymentRecord[] }>
  {
    return forkJoin({ loans: this.getLoans(), repayments: this.getRepayments() }).pipe(
      map(({ loans, repayments }) => {
        const userLoans = loans.filter(l => String(l.userId) === String(userId));
        const loanIds = new Set(userLoans.map(l => String(l.id)));
        const userRepayments = repayments.filter(r => loanIds.has(String(r.loanId)));
        return { loans: userLoans, repayments: userRepayments };
      })
    );
  }
}
