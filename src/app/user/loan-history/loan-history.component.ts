import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { UserService, LoanWithRepayments } from "../../services/user.service";
import { Router } from "@angular/router";
import { User } from "../../modals/user";

@Component({
  selector: "app-loan-history",
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: "./loan-history.component.html",
  styleUrls: ["./loan-history.component.css"],
})
export class LoanHistoryComponent implements OnInit {
  loans: LoanWithRepayments[] = [];
  filteredLoans: LoanWithRepayments[] = [];
  searchTerm: string = "";
  statusFilter: string = "";
  expandedLoan: string | null = null;
  loading: boolean = false;
  currentUserId: string = "";
  currentUserName: string = "";

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.currentUserId = this.userService.getCurrentUserId();
    if (this.currentUserId) {
      this.userService.getUser(this.currentUserId).subscribe({
        next: (user: User) => {
          this.currentUserName = user.name;
        },
        error: (err) => {
          console.error("Error fetching user:", err);
        },
      });
    }
    this.loadLoans();
  }

  loadLoans(): void {
    this.loading = true;
    this.userService.getCurrentUserLoansWithRepayments().subscribe({
      next: (data) => {
        this.loans = data;
        this.filteredLoans = data;
        this.loading = false;
      },
      error: (error) => {
        console.error("Error loading loans:", error);
        this.loading = false;
      },
    });
  }

  filterLoans(): void {
    this.filteredLoans = this.loans.filter((loan) => {
      const matchesSearch =
        !this.searchTerm ||
        loan.id.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        loan.purpose.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus =
        !this.statusFilter ||
        loan.status.toLowerCase() === this.statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }

  // Use actual status from db.json instead of calculated status
  getStatus(loan: LoanWithRepayments): string {
    return loan.status.toLowerCase();
  }

  getTotalRepaid(loan: LoanWithRepayments): number {
    return loan.repaymentHistory.reduce(
      (total, payment) => total + payment.amount,
      0
    );
  }

  toggleDetails(loanId: string): void {
    this.expandedLoan = this.expandedLoan === loanId ? null : loanId;
  }

  trackByLoanId(index: number, loan: LoanWithRepayments): string {
    return loan.id;
  }

  getRemainingAmount(loan: LoanWithRepayments): number {
    return loan.amount - this.getTotalRepaid(loan);
  }

  getCompletionPercentage(loan: LoanWithRepayments): number {
    const percentage = (this.getTotalRepaid(loan) / loan.amount) * 100;
    return Math.round(Math.min(percentage, 100));
  }

  goBack(): void {
    this.router.navigate(["/user/dashboard"]);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
}