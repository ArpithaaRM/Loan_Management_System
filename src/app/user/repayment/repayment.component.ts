import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RepaymentService } from '../../services/repayment.service';
import { UserProfile, LoanRecord, RepaymentRecord } from '../../modals/repayment.interface';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-repayment',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule],
  templateUrl: './repayment.component.html',
  styleUrl: './repayment.component.css'
})
export class RepaymentComponent implements OnInit {
  constructor(private repaymentService: RepaymentService, private router: Router, private auth: AuthService) {}

  ngOnInit(): void {
    // Prefer ID from JWT; fallback to /users/profile
    const candidateId = this.auth.getCurrentUserId();

    if (candidateId) {
      this.loadUserData(String(candidateId));
    } else {
      this.repaymentService.getMe().subscribe({
        next: (me) => this.loadUserData(String(me.id)),
        error: () => {
          alert('Session expired, please log in again');
          this.router.navigate(['/homepage']);
        }
      });
    }
  }

  private getCurrentUserIdFromStorage(): string | null {
    // Primary: keys set by AuthService
    const loggedInId = localStorage.getItem('loggedInUserId');
    if (loggedInId) return String(loggedInId);

    const loggedInUser = localStorage.getItem('loggedInUser');
    if (loggedInUser) {
      try {
        const parsed = JSON.parse(loggedInUser);
        if (parsed?.id) return String(parsed.id);
      } catch {}
    }

    // Backward compatibility: accept older keys used elsewhere
    const rawId = localStorage.getItem('currentUserId');
    if (rawId) return String(rawId);

    const stored = localStorage.getItem('currentUser');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.userId) return String(parsed.userId);
        if (parsed?.id) return String(parsed.id);
        if (parsed?.email || parsed?.name) {
          const email = parsed.email?.toString().toLowerCase();
          const name = parsed.name?.toString().toLowerCase();
          this.repaymentService.getUsers().subscribe(users => {
            const byEmail = email ? users.find(u => u.email?.toLowerCase() === email) : undefined;
            const byName = !byEmail && name ? users.find(u => u.name?.toLowerCase() === name) : undefined;
            const resolved = (byEmail?.id || byName?.id) ? String(byEmail?.id || byName?.id) : null;
            if (resolved) this.loadUserData(resolved);
          });
          return null;
        }
      } catch {}
    }
    return null;
  }

  form = {
    loanId: '',
    amount: null as number | null,
    method: ''
  };

  user: UserProfile | null = null;
  loans: LoanRecord[] = [];
  repayments: RepaymentRecord[] = [];

  selectedLoan: LoanRecord | null = null;
  selectedRepayments: RepaymentRecord[] = [];
  
  // Payment submission state
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  loadUserData(userId: string) {
    this.repaymentService.getUsers().subscribe(users => {
      this.user = users.find(u => String(u.id) === String(userId)) || null;
    });

    this.repaymentService.getUserLoanSummary(userId).subscribe(({ loans, repayments }) => {
      this.loans = loans;
      this.repayments = repayments;
      // Reset selection when user changes
      this.form.loanId = '';
      this.selectedLoan = null;
      this.selectedRepayments = [];
    });
  }

  onLoanChange() {
    const loanIdStr = String(this.form.loanId);
    this.selectedLoan = this.loans.find(l => String(l.id) === loanIdStr) || null;
    if (this.selectedLoan) {
      this.selectedRepayments = this.repayments.filter(r => String(r.loanId) === loanIdStr);
    } else {
      this.selectedRepayments = [];
    }
  }

  onSubmit() {
    if (this.form.loanId && this.form.amount && this.form.method) {
      this.isSubmitting = true;
      this.successMessage = '';
      this.errorMessage = '';

      // Prepare repayment data
      const repaymentData = {
        loanId: this.form.loanId,
        amount: this.form.amount
      };

      // Submit the payment
      this.repaymentService.createRepayment(repaymentData).subscribe({
        next: (newRepayment) => {
          this.isSubmitting = false;
          this.successMessage = `Payment of ₹${this.form.amount} submitted successfully!`;
          
          // Reset form
          this.form = {
            loanId: '',
            amount: null,
            method: ''
          };
          
          // Refresh data to show the new payment
          const currentUserId = this.auth.getCurrentUserId() || this.getCurrentUserIdFromStorage();
          if (currentUserId) {
            this.loadUserData(String(currentUserId));
          }
          
          // Clear success message after 5 seconds
          setTimeout(() => {
            this.successMessage = '';
          }, 5000);
        },
        error: (error) => {
          this.isSubmitting = false;
          this.errorMessage = 'Failed to submit payment. Please try again.';
          console.error('Repayment submission error:', error);
          
          // Clear error message after 5 seconds
          setTimeout(() => {
            this.errorMessage = '';
          }, 5000);
        }
      });
    }
  }

  get totalPaid(): number {
    if (!this.selectedLoan) return 0;
    if (this.selectedLoan.status.toLowerCase() === 'closed') {
      return this.selectedLoan.amount;
    }
    return this.selectedRepayments.reduce((sum, r) => sum + r.amount, 0);
    }

  get outstanding(): number {
    if (!this.selectedLoan) return 0;
    if (this.selectedLoan.status.toLowerCase() === 'closed') {
      return 0;
    }
    return this.selectedLoan ? this.selectedLoan.amount - this.totalPaid : 0;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
