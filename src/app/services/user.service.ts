import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { map, Observable, forkJoin } from "rxjs";
import { User } from "../modals/user";

export interface LoanWithRepayments {
  id: string;
  userId: string;
  amount: number;
  purpose: string;
  duration: number;
  status: string;
  repaymentHistory: any[];
}

@Injectable({
  providedIn: "root",
})
export class UserService {
  private apiUrl = "http://localhost:3000";
  
  // Current user ID - this should come from authentication/session
  private currentUserId = "ec45"; // This should be set from login/auth service

  constructor(private http: HttpClient) {}

  // Get current user ID
  getCurrentUserId(): string {
    return this.currentUserId;
  }

  // Set current user ID (should only be called by auth service)
  setCurrentUserId(userId: string): void {
    this.currentUserId = userId;
  }

  updatePassword(
    userId: string,
    payload: { currentPassword: string; newPassword: string }
  ): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/users/${userId}/password`,
      payload
    );
  }

  getUser(userId: string): Observable<any> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`);
  }

  getLoans(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/loans?userId=${userId}`);
  }

  getRepayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/repayments`);
  }

  updateUser(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/users/${id}`, data);
  }

  getRepaymentsByLoanIds(loanIds: number[]): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/repayments`).pipe(
      map((repayments) => {
        const filtered = repayments.filter((r) =>
          loanIds.includes(Number(r.loanId))
        );
        console.log("Filtered repayments:", filtered);
        return filtered;
      })
    );
  }

  // New method to get current user's loans with repayment history
  getCurrentUserLoansWithRepayments(): Observable<LoanWithRepayments[]> {
    return this.getUserLoansWithRepayments(this.currentUserId);
  }

  // Get loans with repayment history for a specific user
  getUserLoansWithRepayments(userId: string): Observable<LoanWithRepayments[]> {
    return forkJoin({
      loans: this.getLoans(userId),
      allRepayments: this.getRepayments()
    }).pipe(
      map(({ loans, allRepayments }) => {
        return loans.map(loan => {
          // Filter repayments for this specific loan
          const repaymentHistory = allRepayments.filter(
            repayment => repayment.loanId.toString() === loan.id
          );

          return {
            ...loan,
            repaymentHistory
          } as LoanWithRepayments;
        });
      })
    );
  }
}