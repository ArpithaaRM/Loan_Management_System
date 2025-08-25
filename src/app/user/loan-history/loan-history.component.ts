import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { UserService,LoanWithRepayments } from "../../services/user.service";
import { Router } from "@angular/router";

@Component({
  selector: "app-loan-history",
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: "./loan-history.component.html",
  styleUrl: "./loan-history.component.css",
})
export class LoanHistoryComponent implements OnInit {
  loans: LoanWithRepayments[] = [];
  filteredLoans: LoanWithRepayments[] = [];
  searchTerm: string = "";
  statusFilter: string = "";
  expandedLoan: string | null = null;
  loading: boolean = false;
  currentUserId: string = '';

  constructor(private userService: UserService,private router:Router) {}

  ngOnInit(): void {
    this.currentUserId = this.userService.getCurrentUserId();
    this.loadLoans();
  }

  loadLoans(): void {
    this.loading = true;
    this.userService.getCurrentUserLoansWithRepayments().subscribe({
      next: (data) => {
        this.loans = data;
        this.filteredLoans = data;
        this.loading = false;
        console.log('Loaded loans with repayments:', data);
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
        this.getCalculatedStatus(loan) === this.statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  getCalculatedStatus(loan: LoanWithRepayments): string {
    const totalRepaid = this.getTotalRepaid(loan);

    if (totalRepaid >= loan.amount) {
      return "completed";
    } else if (totalRepaid > 0) {
      return "active";
    } else {
      return "pending";
    }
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

  // Removed user switching - users can only see their own data

  // Get remaining amount
  getRemainingAmount(loan: LoanWithRepayments): number {
    return loan.amount - this.getTotalRepaid(loan);
  }

  // Calculate completion percentage
  getCompletionPercentage(loan: LoanWithRepayments): number {
    const percentage = (this.getTotalRepaid(loan) / loan.amount) * 100;
    return Math.round(Math.min(percentage, 100)); // Cap at 100%
  }

    goBack(): void {
    this.router.navigate(['/user/dashboard']);
  }
  // Format date
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}