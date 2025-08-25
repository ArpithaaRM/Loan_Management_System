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

  // Get a user's loans and repayments merged
  getUserLoanSummary(userId: number): Observable<{ loans: LoanRecord[]; repayments: RepaymentRecord[] }>
  {
    return forkJoin({ loans: this.getLoans(), repayments: this.getRepayments() }).pipe(
      map(({ loans, repayments }) => {
        const userLoans = loans.filter(l => Number(l.userId) === Number(userId));
        const loanIds = new Set(userLoans.map(l => Number(l.id)));
        const userRepayments = repayments.filter(r => loanIds.has(Number(r.loanId)));
        return { loans: userLoans, repayments: userRepayments };
      })
    );
  }
}
