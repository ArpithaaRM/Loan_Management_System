import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { LoanApplicationService } from '../../services/loan-application.service';
import { LoanApplication } from '../../interfaces/loan-application.interface';
import { LOAN_PURPOSES, LOAN_DURATIONS } from '../../constants/form-options.constants';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-review-application',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review-application.component.html',
  styleUrl: './review-application.component.css'
})
export class ReviewApplicationComponent implements OnInit {
  @Output() onBack = new EventEmitter<void>();
  @Output() onSubmit = new EventEmitter<void>();

  application!: LoanApplication;
  termsAccepted = false;
  creditCheckConsent = false;
  isSubmitting = false;

  readonly loanPurposes = LOAN_PURPOSES;
  readonly loanDurations = LOAN_DURATIONS;

  constructor(private loanApplicationService: LoanApplicationService) {}

  ngOnInit(): void {
    this.application = this.loanApplicationService.application();
  }

  get calculatedEMI(): number {
    return this.loanApplicationService.calculateEMI(
      +this.application.amount, 
      +this.application.duration
    );
  }

  get totalPayable(): number {
    return this.calculatedEMI * (+this.application.duration || 0);
  }

  maskAadhaar(aadhaar: string): string {
    if (!aadhaar || aadhaar.length !== 12) return aadhaar;
    return `${aadhaar.slice(0, 4)} XXXX XXXX ${aadhaar.slice(-4)}`;
  }

  getOccupationLabel(type: string): string {
    const occupationMap: { [key: string]: string } = {
      'employed': 'Employed',
      'student': 'Student',
      'other': 'Other'
    };
    return occupationMap[type] || type;
  }

  getLoanPurposeLabel(value: string): string {
    const purpose = this.loanPurposes.find(p => p.value === value);
    return purpose ? purpose.label : value;
  }

  getLoanDurationLabel(value: string): string {
    const duration = this.loanDurations.find(d => d.value === value);
    return duration ? duration.label : value;
  }

  getDocumentName(documentType: string): string {
    const document = this.application.documents[documentType as keyof typeof this.application.documents];
    if (document instanceof File) {
      return document.name;
    }
    return 'Uploaded';
  }

  canSubmit(): boolean {
    return this.termsAccepted && this.creditCheckConsent && !this.isSubmitting;
  }

  async submitApplication(): Promise<void> {
    if (!this.canSubmit()) return;

    this.isSubmitting = true;
    
    try {
      // Simulate API call
      await this.simulateApiSubmission();
      
      // Update application status
      this.loanApplicationService.updateApplication({ status: 'pending' });
      
      // Navigate to success page
      this.onSubmit.emit();
      
    } catch (error) {
      alert('There was an error submitting your application. Please try again.');
    } finally {
      this.isSubmitting = false;
    }
  }

  private simulateApiSubmission(): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate 90% success rate
        if (Math.random() > 0.1) {
          resolve();
        } else {
          reject(new Error('API Error'));
        }
      }, 2000);
    });
  }

  goBack(): void {
    this.onBack.emit();
  }
}