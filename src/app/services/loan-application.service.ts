import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoanApplication, PersonalInfo, PageType } from '../interfaces/loan-application.interface';

@Injectable({
  providedIn: 'root'
})
export class LoanApplicationService {
  private readonly apiUrl = 'http://localhost:3000/loanApplications';

  private readonly initialApplication: LoanApplication = {
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      countryCode: '+91',
      dateOfBirth: '',
      aadhaarNumber: '',
      address: {
        street: '',
        city: '',
        state: '',
        pinCode: '',
      },
      occupationType: 'employed',
      employment: {
        employer: '',
        jobTitle: '',
        annualIncome: '',
        employmentType: 'full-time',
        yearsEmployed: '',
      },
    },
    amount: '',
    purpose: '',
    duration: '',
    documents: {
      aadhaarKyc: false,
    },
    status: 'draft'
  };

  // --- Signals ---
  private _application = signal<LoanApplication>(this.initialApplication);
  private _currentPage = signal<PageType>('personal');

  readonly application = this._application.asReadonly();
  readonly currentPage = this._currentPage.asReadonly();
  readonly personalInfo = computed(() => this._application().personalInfo);

  readonly isApplicationComplete = computed(() => {
    const app = this._application();
    return !!(app.personalInfo.firstName && 
             app.personalInfo.lastName && 
             app.personalInfo.email && 
             app.amount && 
             app.purpose);
  });

  constructor(private http: HttpClient) {}

  // ---------------------------
  // API METHODS (json-server)
  // ---------------------------

  getApplications(): Observable<LoanApplication[]> {
    return this.http.get<LoanApplication[]>(this.apiUrl);
  }

  getApplication(id: number): Observable<LoanApplication> {
    return this.http.get<LoanApplication>(${this.apiUrl}/${id}).pipe(
      tap(app => this._application.set(app)) // keep signals in sync
    );
  }

  createApplication(app: LoanApplication): Observable<LoanApplication> {
    return this.http.post<LoanApplication>(this.apiUrl, app).pipe(
      tap(newApp => this._application.set(newApp))
    );
  }

  updateApplicationApi(id: number, app: LoanApplication): Observable<LoanApplication> {
    return this.http.put<LoanApplication>(${this.apiUrl}/${id}, app).pipe(
      tap(updatedApp => this._application.set(updatedApp))
    );
  }

  deleteApplication(id: number): Observable<void> {
    return this.http.delete<void>(${this.apiUrl}/${id});
  }

  // ---------------------------
  // SIGNAL HELPERS (UI only)
  // ---------------------------

  updateApplication(updates: Partial<LoanApplication>): void {
    this._application.update(current => ({ ...current, ...updates }));
  }

  updatePersonalInfo(updates: Partial<PersonalInfo>): void {
    this._application.update(current => ({
      ...current,
      personalInfo: { ...current.personalInfo, ...updates }
    }));
  }

  updateDocuments(updates: Partial<LoanApplication['documents']>): void {
    this._application.update(current => ({
      ...current,
      documents: { ...current.documents, ...updates }
    }));
  }

  navigateTo(page: PageType): void {
    this._currentPage.set(page);
  }

  resetApplication(): void {
    // Instead of resetting to hardcoded initial state,
    // reset by creating a new draft entry in API
    this.createApplication(this.initialApplication).subscribe();
    this._currentPage.set('personal');
  }

  validatePersonalInfo(): boolean {
    const info = this.personalInfo();
    return !!(info.firstName && info.lastName && info.email && 
             info.phone && info.dateOfBirth && info.aadhaarNumber &&
             info.address.street && info.address.city && 
             info.address.state && info.address.pinCode);
  }

  validateLoanDetails(): boolean {
    const app = this._application();
    return !!(app.amount && app.purpose && app.duration);
  }

  calculateEMI(amount: number, durationMonths: number, annualRate: number = 12): number {
    if (!amount || !durationMonths) return 0;
    
    const monthlyRate = annualRate / 12 / 100;
    const emi = (amount * monthlyRate * Math.pow(1 + monthlyRate, durationMonths)) / 
                (Math.pow(1 + monthlyRate, durationMonths) - 1);
    
    return Math.round(emi);
  }
}