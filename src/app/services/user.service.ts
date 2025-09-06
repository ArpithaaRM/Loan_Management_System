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
   appliedDate?: string; 
  repaymentHistory: any[];
}

@Injectable({
  providedIn: "root",
})
export class UserService {
  private apiUrl = "http://localhost:5000";

  private currentUserId: string = localStorage.getItem("loggedInUserId") || "";

  constructor(private http: HttpClient) {}

  getCurrentUserId(): string {
    return this.currentUserId;
  }

  setCurrentUserId(userId: string): void {
    this.currentUserId = userId;
    localStorage.setItem("loggedInUserId", userId);
  }

  updatePassword(
    userId: string,
    payload: { currentPassword: string; newPassword: string }
  ): Observable<any> {
    return this.http.patch<any>(
      `${this.apiUrl}/users/${userId}/password`,
      payload
    );
  }


  getDashboard(userId: string) {
  return this.http.get<any>(`${this.apiUrl}/api/users/${userId}/dashboard`);
}


  getUser(userId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/api/users/${userId}`);
  }

  getLoans(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/api/loans?userId=${userId}`);
  }

  getRepayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/api/repayments`);
  }

  updateUser(id: number, data: any): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/api/users/${id}`, data);
  }

  getRepaymentsByLoanIds(loanIds: number[]): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/api/repayments`).pipe(
      map((repayments) =>
        repayments.filter((r) => loanIds.includes(Number(r.loanId)))
      )
    );
  }

  getCurrentUserLoansWithRepayments(): Observable<LoanWithRepayments[]> {
    return this.getUserLoansWithRepayments(this.currentUserId);
  }

  getUserLoansWithRepayments(userId: string): Observable<LoanWithRepayments[]> {
    return forkJoin({
      loans: this.getLoans(userId),
      allRepayments: this.getRepayments(),
    }).pipe(
      map(({ loans, allRepayments }) =>
        loans.map((loan) => {
          const repaymentHistory = allRepayments.filter(
            (repayment) => repayment.loanId.toString() === loan.id
          );
          return {
            ...loan,
            repaymentHistory,
          } as LoanWithRepayments;
        })
      )
    );
  }
}
