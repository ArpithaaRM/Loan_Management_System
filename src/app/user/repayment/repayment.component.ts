import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RepaymentService } from '../../services/repayment.service';
import { UserProfile, LoanRecord, RepaymentRecord } from '../../modals/repayment.interface';

@Component({
  selector: 'app-repayment',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule],
  templateUrl: './repayment.component.html',
  styleUrl: './repayment.component.css'
})
export class RepaymentComponent implements OnInit {
  constructor(private repaymentService: RepaymentService) {}

  ngOnInit(): void {
    // Load default user 1 summary by default (you can wire auth later)
    this.loadUserData(1);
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

  loadUserData(userId: number) {
    // Get user
    this.repaymentService.getUsers().subscribe(users => {
      this.user = users.find(u => Number(u.id) === Number(userId)) || null;
    });

    // Get joined data
    this.repaymentService.getUserLoanSummary(userId).subscribe(({ loans, repayments }) => {
      this.loans = loans;
      this.repayments = repayments;
    });
  }

  onLoanChange() {
    const loanIdNum = Number(this.form.loanId);
    this.selectedLoan = this.loans.find(l => Number(l.id) === loanIdNum) || null;
    if (this.selectedLoan) {
      this.selectedRepayments = this.repayments.filter(r => Number(r.loanId) === loanIdNum);
    } else {
      this.selectedRepayments = [];
    }
  }

  onSubmit() {
    if (this.form.loanId && this.form.amount && this.form.method) {
      console.log('Repayment Form Submitted:', this.form);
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
}
