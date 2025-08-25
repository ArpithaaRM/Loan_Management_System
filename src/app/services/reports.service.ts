import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import {
  RepaymentTransaction,
  KPIMetric,
  LoanPortfolioItem,
  DisbursementTrend,
  RepaymentRate,
  InterestRevenue,
  RiskAnalysis,
  CustomerSegment,
  ApprovalFunnel,
  ReportData
} from '../modals/reports.interface';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }

  // KPI Metrics
  getKPIMetrics(): Observable<KPIMetric[]> {
    return this.http.get<KPIMetric[]>(`${this.baseUrl}/kpiMetrics`);
  }

  // Repayment History (legacy flat)
  getRepaymentHistory(): Observable<RepaymentTransaction[]> {
    return this.http.get<RepaymentTransaction[]>(`${this.baseUrl}/repaymentHistory`);
  }

  // Loan Portfolio
  getLoanPortfolio(): Observable<LoanPortfolioItem[]> {
    return this.http.get<LoanPortfolioItem[]>(`${this.baseUrl}/loanPortfolio`);
  }

  getLoanStatusDistribution(): Observable<LoanPortfolioItem[]> {
    return this.http.get<LoanPortfolioItem[]>(`${this.baseUrl}/loanStatusDistribution`);
  }

  // Disbursement Trends
  getDisbursementTrends(): Observable<DisbursementTrend[]> {
    return this.http.get<DisbursementTrend[]>(`${this.baseUrl}/disbursementTrends`);
  }

  // Repayment Rates
  getRepaymentRates(): Observable<RepaymentRate[]> {
    return this.http.get<RepaymentRate[]>(`${this.baseUrl}/repaymentRates`);
  }

  // Interest Revenue
  getInterestRevenue(): Observable<InterestRevenue[]> {
    return this.http.get<InterestRevenue[]>(`${this.baseUrl}/interestRevenue`);
  }

  // Risk Analysis
  getRiskAnalysis(): Observable<RiskAnalysis[]> {
    return this.http.get<RiskAnalysis[]>(`${this.baseUrl}/riskAnalysis`);
  }

  // Customer Segments
  getCustomerSegments(): Observable<CustomerSegment[]> {
    return this.http.get<CustomerSegment[]>(`${this.baseUrl}/customerSegments`);
  }

  // Approval Funnel
  getApprovalFunnel(): Observable<ApprovalFunnel[]> {
    return this.http.get<ApprovalFunnel[]>(`${this.baseUrl}/approvalFunnel`);
  }

  // Filtered Repayment History
  getFilteredRepaymentHistory(timeFilter: string, customerFilter: string): Observable<RepaymentTransaction[]> {
    let url = `${this.baseUrl}/repaymentHistory`;
    const params: any = {};
    
    if (timeFilter && timeFilter !== 'All Time') {
      params.timeFilter = timeFilter;
    }
    
    if (customerFilter && customerFilter !== 'All Customers') {
      params.customerFilter = customerFilter;
    }
    
    return this.http.get<RepaymentTransaction[]>(url, { params });
  }

  // Get specific report data
  getReportData(reportType: string): Observable<ReportData> {
    return this.http.get<Record<string, ReportData>>(`${this.baseUrl}/reportData`).pipe(
      switchMap((data) => {
        const fromDb = data?.[reportType];
        if (fromDb && (fromDb.metrics?.length || fromDb.tableData?.length || fromDb.chartData?.length || fromDb.insights?.length)) {
          return of(fromDb as ReportData);
        }
        // Fallback: build dynamically from base collections
        return this.buildReportFromCollections(reportType);
      })
    );
  }

  private buildReportFromCollections(reportType: string): Observable<ReportData> {
    switch (reportType) {
      case 'portfolio': {
        return forkJoin({
          portfolio: this.getLoanPortfolio(),
          status: this.getLoanStatusDistribution()
        }).pipe(
          map(({ portfolio, status }) => {
            const totalAmount = portfolio.reduce((s, p) => s + (p.amount || 0), 0);
            const activeLoans = status.find(s => s.type === 'Active')?.count || 0;
            const closedLoans = status.find(s => s.type === 'Closed')?.count || 0;
            const overdueLoans = status.find(s => s.type === 'Overdue')?.count || 0;
            return {
              id: 1,
              title: 'Loan Portfolio Overview',
              subtitle: 'Distribution by type & status',
              icon: 'bi bi-pie-chart-fill',
              color: 'primary',
              metrics: [
                { value: `$${totalAmount.toLocaleString()}`, label: 'Total Portfolio' },
                { value: String(activeLoans), label: 'Active Loans' },
                { value: String(closedLoans), label: 'Closed Loans' },
                { value: String(overdueLoans), label: 'Overdue Loans' },
              ],
              chartTitle: 'Distribution by Loan Type',
              chartData: portfolio.map(p => ({
                label: p.type,
                value: `${p.percentage ?? 0}%`,
                percentage: p.percentage ?? 0,
                count: `${p.count} loans`,
                amount: `$${p.amount.toLocaleString()}`
              })),
              insights: [
                'Portfolio summarized dynamically from live data',
              ]
            } as ReportData;
          })
        );
      }
      case 'disbursement': {
        return this.getDisbursementTrends().pipe(
          map((rows) => ({
            id: 2,
            title: 'Disbursement Trends',
            subtitle: 'Monthly trends & growth analysis',
            icon: 'bi bi-graph-up',
            color: 'info',
            metrics: [
              { value: `$${rows.reduce((s, r) => s + (r.currentYear || 0), 0).toLocaleString()}` , label: 'Current Year Total' },
              { value: `$${rows.reduce((s, r) => s + (r.previousYear || 0), 0).toLocaleString()}` , label: 'Previous Year Total' },
              { value: `${(rows.at(-1)?.growth ?? 0).toFixed(1)}%`, label: 'Latest Growth' },
              { value: String(rows.length), label: 'Months Data' }
            ],
            tableTitle: 'Monthly Trends',
            tableHeaders: ['Month','Amount','Growth'],
            tableData: rows.slice(-6).reverse().map(r => ([
              { value: r.month, class: '' },
              { value: `$${r.currentYear.toLocaleString()}`, class: 'fw-semibold' },
              { value: `${r.growth}%`, class: r.growth >= 0 ? 'text-success' : 'text-danger' }
            ])),
            insights: ['Generated from disbursementTrends data']
          } as ReportData))
        );
      }
      case 'repayment': {
        return this.getRepaymentRates().pipe(
          map(rows => ({
            id: 3,
            title: 'Repayment & Default Rates',
            subtitle: 'Performance metrics and risk assessment',
            icon: 'bi bi-bar-chart-fill',
            color: 'warning',
            metrics: [
              { value: `${rows.at(-1)?.repaymentRate ?? 0}%`, label: 'Latest Repayment Rate' },
              { value: String(rows.at(-1)?.total ?? 0), label: 'Total Loans' }
            ],
            tableTitle: 'Monthly Performance',
            tableHeaders: ['Month','Repaid','Overdue','Defaulted','Rate'],
            tableData: rows.slice(-6).reverse().map(r => ([
              { value: r.month, class: '' },
              { value: String(r.fullyRepaid), class: 'text-success' },
              { value: String(r.overdue), class: 'text-warning' },
              { value: String(r.defaulted), class: 'text-danger' },
              { value: `${r.repaymentRate}%`, class: r.repaymentRate >= 90 ? 'fw-semibold text-success' : 'fw-semibold text-warning' }
            ])),
            insights: ['Built from repaymentRates data']
          } as ReportData))
        );
      }
      case 'revenue': {
        return this.getInterestRevenue().pipe(
          map(rows => ({
            id: 4,
            title: 'Interest Revenue',
            subtitle: 'Monthly revenue breakdown by loan type',
            icon: 'bi bi-cash-stack',
            color: 'success',
            metrics: [
              { value: `$${rows.reduce((s, r) => s + (r.total || 0), 0).toLocaleString()}` , label: 'Annual Revenue' },
              { value: `$${Math.round(rows.reduce((s, r) => s + (r.total || 0), 0) / (rows.length || 1)).toLocaleString()}` , label: 'Monthly Avg' }
            ],
            chartTitle: 'Latest Month Breakdown',
            chartData: (() => {
              const last = rows.at(-1);
              if (!last) return [] as any[];
              return [
                { label: 'Business Loans', value: `$${last.businessLoans.toLocaleString()}`, percentage: 0, count: 'Latest', amount: '' },
                { label: 'Home Loans', value: `$${last.homeLoans.toLocaleString()}`, percentage: 0, count: 'Latest', amount: '' },
                { label: 'Personal Loans', value: `$${last.personalLoans.toLocaleString()}`, percentage: 0, count: 'Latest', amount: '' },
                { label: 'Education Loans', value: `$${last.educationLoans.toLocaleString()}`, percentage: 0, count: 'Latest', amount: '' }
              ];
            })(),
            insights: ['Derived from interestRevenue data']
          } as ReportData))
        );
      }
      case 'risk': {
        return this.getRiskAnalysis().pipe(
          map(rows => ({
            id: 5,
            title: 'Risk Analysis',
            subtitle: 'Regional risk assessment and monitoring',
            icon: 'bi bi-exclamation-triangle-fill',
            color: 'danger',
            tableTitle: 'Regional Risk Assessment',
            tableHeaders: ['Region','Total','Active','Overdue','Risk Score'],
            tableData: rows.map(r => ([
              { value: r.region, class: '' },
              { value: String(r.totalLoans), class: '' },
              { value: String(r.activeLoans), class: 'text-success' },
              { value: String(r.overdueLoans), class: 'text-warning' },
              { value: `${r.riskScore}%`, class: r.riskScore > 15 ? 'fw-semibold text-danger' : 'fw-semibold text-success' }
            ])),
            insights: ['Compiled from riskAnalysis data']
          } as ReportData))
        );
      }
      case 'segmentation': {
        return this.getCustomerSegments().pipe(
          map(rows => ({
            id: 6,
            title: 'Customer Segmentation',
            subtitle: 'Loan distribution by customer type',
            icon: 'bi bi-people-fill',
            color: 'primary',
            chartTitle: 'Distribution by Customer Type',
            chartData: rows.map(r => ({
              label: r.segment,
              value: `${r.percentage}%`,
              percentage: r.percentage,
              count: `${r.customerCount} customers`,
              amount: `$${r.loanAmount.toLocaleString()}`
            })),
            insights: ['Generated from customerSegments data']
          } as ReportData))
        );
      }
      case 'funnel': {
        return this.getApprovalFunnel().pipe(
          map(rows => ({
            id: 7,
            title: 'Approval Funnel',
            subtitle: 'Conversion rates and process efficiency',
            icon: 'bi bi-funnel-fill',
            color: 'dark',
            chartTitle: 'Funnel Stages and Conversion Rates',
            chartData: rows.map(r => ({
              label: r.stage,
              value: String(r.count),
              percentage: r.percentage,
              count: `${r.conversionRate}%`,
              amount: ''
            })),
            insights: ['Built from approvalFunnel data']
          } as ReportData))
        );
      }
      default:
        return of({ id: 0, title: 'Report', subtitle: '', icon: '', color: 'primary' } as ReportData);
    }
  }

  // Get users for customer filters
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users`);
  }

  // Loans
  getLoans(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/loans`);
  }

  // Repayments
  getRepayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/repayments`);
  }

  // Expanded repayment history by joining users + loans + repayments
  getRepaymentHistoryExpanded(): Observable<RepaymentTransaction[]> {
    return forkJoin({
      users: this.getUsers(),
      loans: this.getLoans(),
      repayments: this.getRepayments()
    }).pipe(
      map(({ users, loans, repayments }) => {
        const loanIdToLoan = new Map<string, any>();
        loans.forEach(l => loanIdToLoan.set(String(l.id), l));

        const userIdToName = new Map<string, string>();
        users.forEach(u => userIdToName.set(String(u.id), u.name));

        const rows: RepaymentTransaction[] = [];
        repayments.forEach((r: any) => {
          const loan = loanIdToLoan.get(String(r.loanId));
          if (!loan) return;
          const userName = userIdToName.get(String(loan.userId));
          if (!userName) return;
          const displayLoanId = String(loan.id);
          rows.push({
            id: Number(r.id),
            date: r.date,
            customer: userName,
            loanId: displayLoanId,
            amount: Number(r.amount),
            status: 'Completed'
          } as unknown as RepaymentTransaction);
        });

        // Sort desc by date
        rows.sort((a, b) => (a.date < b.date ? 1 : -1));
        return rows;
      })
    );
  }

  // Export data
  exportCSV(data: RepaymentTransaction[], filename: string): void {
    const headers = ['Date', 'Customer', 'Loan ID', 'Amount', 'Status'];
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        row.date,
        row.customer,
        row.loanId,
        row.amount,
        row.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportPDF(data: RepaymentTransaction[], filename: string): void {
    // Create a simple HTML table for PDF
    let tableHTML = `
      <html>
        <head>
          <title>Repayment History Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .header { text-align: center; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Repayment History Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Loan ID</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
    `;

    data.forEach(row => {
      tableHTML += `
        <tr>
          <td>${row.date}</td>
          <td>${row.customer}</td>
          <td>${row.loanId}</td>
          <td>$${row.amount.toLocaleString()}</td>
          <td>${row.status}</td>
        </tr>
      `;
    });

    tableHTML += `
            </tbody>
          </table>
        </body>
      </html>
    `;

    // Create blob and download
    const blob = new Blob([tableHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
