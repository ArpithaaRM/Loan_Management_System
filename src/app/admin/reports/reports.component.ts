import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface RepaymentTransaction {
  date: string;
  customer: string;
  loanId: string;
  amount: number;
  status: string;
}

interface KPIMetric {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color: string;
}

interface LoanPortfolioItem {
  type: string;
  amount: number;
  count: number;
  percentage: number;
  status: string;
}

interface DisbursementTrend {
  month: string;
  currentYear: number;
  previousYear: number;
  growth: number;
}

interface RepaymentRate {
  month: string;
  fullyRepaid: number;
  overdue: number;
  defaulted: number;
  total: number;
  repaymentRate: number;
}

interface InterestRevenue {
  month: string;
  homeLoans: number;
  personalLoans: number;
  businessLoans: number;
  educationLoans: number;
  total: number;
}

interface RiskAnalysis {
  region: string;
  totalLoans: number;
  activeLoans: number;
  overdueLoans: number;
  defaultedLoans: number;
  riskScore: number;
}

interface CustomerSegment {
  segment: string;
  loanAmount: number;
  customerCount: number;
  averageLoanSize: number;
  percentage: number;
}

interface ApprovalFunnel {
  stage: string;
  count: number;
  percentage: number;
  conversionRate: number;
}

interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  segment: string;
  region: string;
  totalLoans: number;
  activeLoans: number;
  totalBorrowed: number;
  totalRepaid: number;
  creditScore: number;
  status: string;
}

interface ReportData {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  metrics?: Array<{value: string, label: string}>;
  chartData?: Array<{label: string, value: string, percentage: number, count: string, amount: string}>;
  chartTitle?: string;
  tableData?: Array<Array<{value: string, class: string}>>;
  tableHeaders?: string[];
  tableTitle?: string;
  insights?: string[];
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  ngOnInit() {
    this.updateKPIMetrics();
  }

  // KPI Metrics - will be updated dynamically
  kpiMetrics: KPIMetric[] = [
    {
      title: 'Total Repayments',
      value: '$0',
      subtitle: '0 transactions',
      icon: '$',
      color: 'green'
    },
    {
      title: 'Unique Customers',
      value: '0',
      subtitle: 'active repayers',
      icon: '👥',
      color: 'blue'
    },
    {
      title: 'Average Repayment',
      value: '$0',
      subtitle: 'per transaction',
      icon: '📈',
      color: 'purple'
    },
    {
      title: 'This Month',
      value: '$0',
      subtitle: 'estimated monthly',
      icon: '📅',
      color: 'orange'
    }
  ];

  // Repayment History
  repaymentHistory: RepaymentTransaction[] = [
    // Current month data (January 2025)
    {
      date: '2025-01-15',
      customer: 'John Doe',
      loanId: 'L001',
      amount: 5000,
      status: 'Completed'
    },
    {
      date: '2025-01-10',
      customer: 'Mike Johnson',
      loanId: 'L003',
      amount: 3000,
      status: 'Completed'
    },
    {
      date: '2025-01-05',
      customer: 'Sarah Wilson',
      loanId: 'L004',
      amount: 7500,
      status: 'Completed'
    },
    // Last month data (December 2024)
    {
      date: '2024-12-20',
      customer: 'John Doe',
      loanId: 'L001',
      amount: 5000,
      status: 'Completed'
    },
    {
      date: '2024-12-15',
      customer: 'David Brown',
      loanId: 'L005',
      amount: 2500,
      status: 'Completed'
    },
    {
      date: '2024-12-10',
      customer: 'Emily Davis',
      loanId: 'L006',
      amount: 4000,
      status: 'Completed'
    },
    // This year data (earlier months of 2024)
    {
      date: '2024-11-15',
      customer: 'Robert Miller',
      loanId: 'L007',
      amount: 6000,
      status: 'Completed'
    },
    {
      date: '2024-10-20',
      customer: 'Lisa Garcia',
      loanId: 'L008',
      amount: 3500,
      status: 'Completed'
    },
    {
      date: '2024-09-10',
      customer: 'James Rodriguez',
      loanId: 'L009',
      amount: 4500,
      status: 'Completed'
    },
    {
      date: '2024-08-05',
      customer: 'John Doe',
      loanId: 'L002',
      amount: 8000,
      status: 'Completed'
    },
    {
      date: '2024-07-15',
      customer: 'Mike Johnson',
      loanId: 'L003',
      amount: 3000,
      status: 'Completed'
    },
    {
      date: '2024-06-20',
      customer: 'Sarah Wilson',
      loanId: 'L004',
      amount: 7500,
      status: 'Completed'
    },
    {
      date: '2024-05-10',
      customer: 'David Brown',
      loanId: 'L005',
      amount: 2500,
      status: 'Completed'
    },
    {
      date: '2024-04-15',
      customer: 'Emily Davis',
      loanId: 'L006',
      amount: 4000,
      status: 'Completed'
    },
    {
      date: '2024-03-20',
      customer: 'Robert Miller',
      loanId: 'L007',
      amount: 6000,
      status: 'Completed'
    },
    {
      date: '2024-02-10',
      customer: 'Lisa Garcia',
      loanId: 'L008',
      amount: 3500,
      status: 'Completed'
    }
  ];

  // 1. Loan Portfolio Overview (Pie/Donut Chart Data)
  loanPortfolio: LoanPortfolioItem[] = [
    { type: 'Home Loans', amount: 2500000, count: 45, percentage: 35, status: 'Active' },
    { type: 'Personal Loans', amount: 1800000, count: 120, percentage: 25, status: 'Active' },
    { type: 'Business Loans', amount: 3200000, count: 28, percentage: 45, status: 'Active' },
    { type: 'Education Loans', amount: 800000, count: 35, percentage: 12, status: 'Active' },
    { type: 'Vehicle Loans', amount: 600000, count: 22, percentage: 8, status: 'Active' }
  ];

  loanStatusDistribution: LoanPortfolioItem[] = [
    { type: 'Active', amount: 8900000, count: 250, percentage: 75, status: 'Active' },
    { type: 'Closed', amount: 2100000, count: 180, percentage: 18, status: 'Closed' },
    { type: 'Overdue', amount: 800000, count: 25, percentage: 7, status: 'Overdue' }
  ];

  // 2. Loan Disbursement Trends (Line/Area Chart Data)
  disbursementTrends: DisbursementTrend[] = [
    { month: 'Jan 2024', currentYear: 1200000, previousYear: 980000, growth: 22.4 },
    { month: 'Feb 2024', currentYear: 1350000, previousYear: 1100000, growth: 22.7 },
    { month: 'Mar 2024', currentYear: 1420000, previousYear: 1250000, growth: 13.6 },
    { month: 'Apr 2024', currentYear: 1580000, previousYear: 1320000, growth: 19.7 },
    { month: 'May 2024', currentYear: 1650000, previousYear: 1400000, growth: 17.9 },
    { month: 'Jun 2024', currentYear: 1780000, previousYear: 1480000, growth: 20.3 },
    { month: 'Jul 2024', currentYear: 1850000, previousYear: 1550000, growth: 19.4 },
    { month: 'Aug 2024', currentYear: 1920000, previousYear: 1620000, growth: 18.5 },
    { month: 'Sep 2024', currentYear: 2050000, previousYear: 1680000, growth: 22.0 },
    { month: 'Oct 2024', currentYear: 2180000, previousYear: 1750000, growth: 24.6 },
    { month: 'Nov 2024', currentYear: 2250000, previousYear: 1820000, growth: 23.6 },
    { month: 'Dec 2024', currentYear: 2350000, previousYear: 1900000, growth: 23.7 }
  ];

  // 3. Repayment & Default Rates (Stacked Bar Chart Data)
  repaymentRates: RepaymentRate[] = [
    { month: 'Jan 2024', fullyRepaid: 45, overdue: 8, defaulted: 2, total: 55, repaymentRate: 81.8 },
    { month: 'Feb 2024', fullyRepaid: 52, overdue: 6, defaulted: 1, total: 59, repaymentRate: 88.1 },
    { month: 'Mar 2024', fullyRepaid: 48, overdue: 10, defaulted: 3, total: 61, repaymentRate: 78.7 },
    { month: 'Apr 2024', fullyRepaid: 55, overdue: 7, defaulted: 2, total: 64, repaymentRate: 85.9 },
    { month: 'May 2024', fullyRepaid: 58, overdue: 5, defaulted: 1, total: 64, repaymentRate: 90.6 },
    { month: 'Jun 2024', fullyRepaid: 62, overdue: 4, defaulted: 1, total: 67, repaymentRate: 92.5 },
    { month: 'Jul 2024', fullyRepaid: 59, overdue: 8, defaulted: 2, total: 69, repaymentRate: 85.5 },
    { month: 'Aug 2024', fullyRepaid: 65, overdue: 6, defaulted: 1, total: 72, repaymentRate: 90.3 },
    { month: 'Sep 2024', fullyRepaid: 68, overdue: 5, defaulted: 2, total: 75, repaymentRate: 90.7 },
    { month: 'Oct 2024', fullyRepaid: 72, overdue: 4, defaulted: 1, total: 77, repaymentRate: 93.5 },
    { month: 'Nov 2024', fullyRepaid: 75, overdue: 3, defaulted: 1, total: 79, repaymentRate: 94.9 },
    { month: 'Dec 2024', fullyRepaid: 78, overdue: 2, defaulted: 1, total: 81, repaymentRate: 96.3 }
  ];

  // 4. Interest Revenue (Bar Chart Data)
  interestRevenue: InterestRevenue[] = [
    { month: 'Jan 2024', homeLoans: 45000, personalLoans: 28000, businessLoans: 52000, educationLoans: 12000, total: 137000 },
    { month: 'Feb 2024', homeLoans: 48000, personalLoans: 32000, businessLoans: 55000, educationLoans: 13500, total: 148500 },
    { month: 'Mar 2024', homeLoans: 52000, personalLoans: 35000, businessLoans: 58000, educationLoans: 14000, total: 159000 },
    { month: 'Apr 2024', homeLoans: 55000, personalLoans: 38000, businessLoans: 62000, educationLoans: 15000, total: 170000 },
    { month: 'May 2024', homeLoans: 58000, personalLoans: 42000, businessLoans: 65000, educationLoans: 16000, total: 181000 },
    { month: 'Jun 2024', homeLoans: 62000, personalLoans: 45000, businessLoans: 68000, educationLoans: 17000, total: 192000 },
    { month: 'Jul 2024', homeLoans: 65000, personalLoans: 48000, businessLoans: 72000, educationLoans: 18000, total: 203000 },
    { month: 'Aug 2024', homeLoans: 68000, personalLoans: 52000, businessLoans: 75000, educationLoans: 19000, total: 214000 },
    { month: 'Sep 2024', homeLoans: 72000, personalLoans: 55000, businessLoans: 78000, educationLoans: 20000, total: 225000 },
    { month: 'Oct 2024', homeLoans: 75000, personalLoans: 58000, businessLoans: 82000, educationLoans: 21000, total: 236000 },
    { month: 'Nov 2024', homeLoans: 78000, personalLoans: 62000, businessLoans: 85000, educationLoans: 22000, total: 247000 },
    { month: 'Dec 2024', homeLoans: 82000, personalLoans: 65000, businessLoans: 88000, educationLoans: 23000, total: 258000 }
  ];

  // 5. Risk Analysis (Heatmap Data)
  riskAnalysis: RiskAnalysis[] = [
    { region: 'North Region', totalLoans: 450, activeLoans: 380, overdueLoans: 45, defaultedLoans: 25, riskScore: 15.6 },
    { region: 'South Region', totalLoans: 520, activeLoans: 460, overdueLoans: 35, defaultedLoans: 25, riskScore: 11.5 },
    { region: 'East Region', totalLoans: 380, activeLoans: 320, overdueLoans: 40, defaultedLoans: 20, riskScore: 15.8 },
    { region: 'West Region', totalLoans: 480, activeLoans: 420, overdueLoans: 38, defaultedLoans: 22, riskScore: 12.5 },
    { region: 'Central Region', totalLoans: 350, activeLoans: 290, overdueLoans: 42, defaultedLoans: 18, riskScore: 17.1 },
    { region: 'Northeast Region', totalLoans: 280, activeLoans: 240, overdueLoans: 28, defaultedLoans: 12, riskScore: 14.3 }
  ];

  // 6. Customer Segmentation (Tree Map Data)
  customerSegments: CustomerSegment[] = [
    { segment: 'Salaried Employees', loanAmount: 3200000, customerCount: 180, averageLoanSize: 17778, percentage: 45 },
    { segment: 'Self-Employed', loanAmount: 2800000, customerCount: 95, averageLoanSize: 29474, percentage: 39 },
    { segment: 'Business Owners', loanAmount: 1200000, customerCount: 35, averageLoanSize: 34286, percentage: 17 },
    { segment: 'Students', loanAmount: 800000, customerCount: 120, averageLoanSize: 6667, percentage: 11 },
    { segment: 'Retirees', loanAmount: 400000, customerCount: 25, averageLoanSize: 16000, percentage: 6 }
  ];

  // 7. Loan Approval Funnel (Funnel Chart Data)
  approvalFunnel: ApprovalFunnel[] = [
    { stage: 'Applications Received', count: 1250, percentage: 100, conversionRate: 100 },
    { stage: 'Applications Reviewed', count: 1180, percentage: 94.4, conversionRate: 94.4 },
    { stage: 'Applications Approved', count: 1050, percentage: 84, conversionRate: 89 },
    { stage: 'Loans Disbursed', count: 980, percentage: 78.4, conversionRate: 93.3 },
    { stage: 'Active Loans', count: 920, percentage: 73.6, conversionRate: 93.9 }
  ];

  // Customer Details (Extended)
  customerDetails: CustomerDetail[] = [
    {
      id: 'C001',
      name: 'John Doe',
      email: 'john.doe@email.com',
      phone: '+1-555-0123',
      segment: 'Salaried Employees',
      region: 'North Region',
      totalLoans: 3,
      activeLoans: 1,
      totalBorrowed: 75000,
      totalRepaid: 50000,
      creditScore: 780,
      status: 'Active'
    },
    {
      id: 'C002',
      name: 'Mike Johnson',
      email: 'mike.johnson@email.com',
      phone: '+1-555-0124',
      segment: 'Self-Employed',
      region: 'South Region',
      totalLoans: 2,
      activeLoans: 1,
      totalBorrowed: 45000,
      totalRepaid: 30000,
      creditScore: 720,
      status: 'Active'
    },
    {
      id: 'C003',
      name: 'Sarah Wilson',
      email: 'sarah.wilson@email.com',
      phone: '+1-555-0125',
      segment: 'Business Owners',
      region: 'East Region',
      totalLoans: 4,
      activeLoans: 2,
      totalBorrowed: 120000,
      totalRepaid: 85000,
      creditScore: 810,
      status: 'Active'
    },
    {
      id: 'C004',
      name: 'David Brown',
      email: 'david.brown@email.com',
      phone: '+1-555-0126',
      segment: 'Salaried Employees',
      region: 'West Region',
      totalLoans: 1,
      activeLoans: 1,
      totalBorrowed: 25000,
      totalRepaid: 8000,
      creditScore: 690,
      status: 'Active'
    },
    {
      id: 'C005',
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      phone: '+1-555-0127',
      segment: 'Students',
      region: 'Central Region',
      totalLoans: 1,
      activeLoans: 1,
      totalBorrowed: 15000,
      totalRepaid: 5000,
      creditScore: 650,
      status: 'Active'
    },
    {
      id: 'C006',
      name: 'Robert Miller',
      email: 'robert.miller@email.com',
      phone: '+1-555-0128',
      segment: 'Self-Employed',
      region: 'Northeast Region',
      totalLoans: 2,
      activeLoans: 1,
      totalBorrowed: 60000,
      totalRepaid: 40000,
      creditScore: 750,
      status: 'Active'
    },
    {
      id: 'C007',
      name: 'Lisa Garcia',
      email: 'lisa.garcia@email.com',
      phone: '+1-555-0129',
      segment: 'Business Owners',
      region: 'North Region',
      totalLoans: 3,
      activeLoans: 2,
      totalBorrowed: 95000,
      totalRepaid: 65000,
      creditScore: 795,
      status: 'Active'
    },
    {
      id: 'C008',
      name: 'James Rodriguez',
      email: 'james.rodriguez@email.com',
      phone: '+1-555-0130',
      segment: 'Retirees',
      region: 'South Region',
      totalLoans: 1,
      activeLoans: 1,
      totalBorrowed: 35000,
      totalRepaid: 12000,
      creditScore: 680,
      status: 'Active'
    }
  ];

  // Filter states
  selectedTimeFilter = 'All Time';
  selectedCustomerFilter = 'All Customers';

  timeFilters = ['All Time', 'This Month', 'Last Month', 'This Year'];
  customerFilters = ['All Customers', 'John Doe', 'Mike Johnson', 'Sarah Wilson', 'David Brown', 'Emily Davis', 'Robert Miller', 'Lisa Garcia', 'James Rodriguez'];

  // Modal state
  currentReport: ReportData = {
    title: '',
    subtitle: '',
    icon: '',
    color: 'primary'
  };

  // Methods
  exportCSV() {
    const filteredData = this.getFilteredRepaymentHistory();
    const headers = ['Date', 'Customer', 'Loan ID', 'Amount', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row => [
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
    link.setAttribute('download', `repayment_history_${this.selectedTimeFilter.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportPDF() {
    const filteredData = this.getFilteredRepaymentHistory();
    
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
            .filters { margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Repayment History Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          <div class="filters">
            <p><strong>Time Period:</strong> ${this.selectedTimeFilter}</p>
            <p><strong>Customer Filter:</strong> ${this.selectedCustomerFilter}</p>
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

    filteredData.forEach(row => {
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
    link.download = `repayment_history_${this.selectedTimeFilter.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  formatCurrency(amount: number): string {
    return `$${amount.toLocaleString()}`;
  }

  // Get filtered data based on selected filters
  getFilteredRepaymentHistory(): RepaymentTransaction[] {
    let filtered = this.repaymentHistory;
    
    console.log('🔍 Filtering data...');
    console.log('📅 Selected time filter:', this.selectedTimeFilter);
    console.log('👤 Selected customer filter:', this.selectedCustomerFilter);
    console.log('📊 Total records before filtering:', filtered.length);
    
    // Apply time filter
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    console.log('📅 Current date:', now.toISOString());
    console.log('📅 Current month:', currentMonth, 'Current year:', currentYear);
    
    switch (this.selectedTimeFilter) {
      case 'This Month':
        filtered = filtered.filter(item => {
          const itemDate = new Date(item.date);
          const matches = itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
          console.log(`📅 ${item.date} (${itemDate.getMonth()}/${itemDate.getFullYear()}) matches This Month: ${matches}`);
          return matches;
        });
        break;
      case 'Last Month':
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        console.log('📅 Last month:', lastMonth, 'Last month year:', lastMonthYear);
        filtered = filtered.filter(item => {
          const itemDate = new Date(item.date);
          const matches = itemDate.getMonth() === lastMonth && itemDate.getFullYear() === lastMonthYear;
          console.log(`📅 ${item.date} (${itemDate.getMonth()}/${itemDate.getFullYear()}) matches Last Month: ${matches}`);
          return matches;
        });
        break;
      case 'This Year':
        filtered = filtered.filter(item => {
          const itemDate = new Date(item.date);
          const matches = itemDate.getFullYear() === currentYear;
          console.log(`📅 ${item.date} (${itemDate.getFullYear()}) matches This Year: ${matches}`);
          return matches;
        });
        break;
      case 'All Time':
      default:
        console.log('📅 No time filtering applied (All Time)');
        break;
    }
    
    console.log('📊 Records after time filtering:', filtered.length);
    
    // Apply customer filter
    if (this.selectedCustomerFilter !== 'All Customers') {
      filtered = filtered.filter(item => {
        const matches = item.customer === this.selectedCustomerFilter;
        console.log(`👤 ${item.customer} matches ${this.selectedCustomerFilter}: ${matches}`);
        return matches;
      });
    } else {
      console.log('👤 No customer filtering applied (All Customers)');
    }
    
    console.log('📊 Final filtered records:', filtered.length);
    return filtered;
  }

  // Get customer details by name
  getCustomerDetails(customerName: string): CustomerDetail | undefined {
    return this.customerDetails.find(customer => customer.name === customerName);
  }

  // Calculate total metrics
  getTotalMetrics() {
    const filteredData = this.getFilteredRepaymentHistory();
    const totalRepayments = filteredData.reduce((sum, item) => sum + item.amount, 0);
    const uniqueCustomers = new Set(filteredData.map(item => item.customer)).size;
    const averageRepayment = filteredData.length > 0 ? totalRepayments / filteredData.length : 0;
    
    return {
      totalRepayments,
      uniqueCustomers,
      averageRepayment
    };
  }

  // Update KPI metrics based on filtered data
  updateKPIMetrics() {
    const metrics = this.getTotalMetrics();
    
    this.kpiMetrics[0].value = `$${metrics.totalRepayments.toLocaleString()}`;
    this.kpiMetrics[0].subtitle = `${this.getFilteredRepaymentHistory().length} transactions`;
    
    this.kpiMetrics[1].value = metrics.uniqueCustomers.toString();
    this.kpiMetrics[1].subtitle = 'active repayers';
    
    this.kpiMetrics[2].value = `$${metrics.averageRepayment.toLocaleString(undefined, {maximumFractionDigits: 0})}`;
    this.kpiMetrics[2].subtitle = 'per transaction';
    
    // Calculate this month's estimated monthly based on current month data
    const currentMonthData = this.repaymentHistory.filter(item => {
      const itemDate = new Date(item.date);
      const now = new Date();
      return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
    });
    const thisMonthTotal = currentMonthData.reduce((sum, item) => sum + item.amount, 0);
    this.kpiMetrics[3].value = `$${thisMonthTotal.toLocaleString()}`;
    this.kpiMetrics[3].subtitle = 'this month total';
  }

  // Handle filter changes
  onFilterChange() {
    console.log('🔄 Filter changed!');
    console.log('📅 New time filter:', this.selectedTimeFilter);
    console.log('👤 New customer filter:', this.selectedCustomerFilter);
    this.updateKPIMetrics();
  }

  // Show specific analytics report with beautiful modal
  showReport(reportType: string) {
    console.log(`Showing ${reportType} report...`);
    
    switch(reportType) {
      case 'portfolio':
        this.currentReport = {
          title: 'Loan Portfolio Overview',
          subtitle: 'Distribution by type & status',
          icon: 'bi bi-pie-chart-fill',
          color: 'primary',
          metrics: [
            { value: '$8.9M', label: 'Total Portfolio' },
            { value: '250', label: 'Active Loans' },
            { value: '180', label: 'Closed Loans' },
            { value: '25', label: 'Overdue Loans' }
          ],
          chartData: [
            { label: 'Business Loans', value: '45%', percentage: 45, count: '28 loans', amount: '$3.2M' },
            { label: 'Home Loans', value: '35%', percentage: 35, count: '45 loans', amount: '$2.5M' },
            { label: 'Personal Loans', value: '25%', percentage: 25, count: '120 loans', amount: '$1.8M' },
            { label: 'Education Loans', value: '12%', percentage: 12, count: '35 loans', amount: '$800K' },
            { label: 'Vehicle Loans', value: '8%', percentage: 8, count: '22 loans', amount: '$600K' }
          ],
          chartTitle: 'Distribution by Loan Type',
          insights: [
            'Business loans dominate the portfolio with 45% share',
            'Home loans represent the second largest segment',
            'Personal loans have the highest number of borrowers',
            'Education and vehicle loans show steady growth'
          ]
        };
        break;
        
      case 'disbursement':
        this.currentReport = {
          title: 'Disbursement Trends',
          subtitle: 'Monthly trends & growth analysis',
          icon: 'bi bi-graph-up',
          color: 'info',
          metrics: [
            { value: '$23.5M', label: 'Current Year' },
            { value: '$19.0M', label: 'Previous Year' },
            { value: '+23.7%', label: 'Growth Rate' },
            { value: '12', label: 'Months Data' }
          ],
          tableData: [
            [{value: 'Dec 2024', class: ''}, {value: '$2.35M', class: 'fw-semibold'}, {value: '+23.7%', class: 'text-success'}],
            [{value: 'Nov 2024', class: ''}, {value: '$2.25M', class: 'fw-semibold'}, {value: '+23.6%', class: 'text-success'}],
            [{value: 'Oct 2024', class: ''}, {value: '$2.18M', class: 'fw-semibold'}, {value: '+24.6%', class: 'text-success'}],
            [{value: 'Sep 2024', class: ''}, {value: '$2.05M', class: 'fw-semibold'}, {value: '+22.0%', class: 'text-success'}],
            [{value: 'Aug 2024', class: ''}, {value: '$1.92M', class: 'fw-semibold'}, {value: '+18.5%', class: 'text-success'}],
            [{value: 'Jul 2024', class: ''}, {value: '$1.85M', class: 'fw-semibold'}, {value: '+19.4%', class: 'text-success'}]
          ],
          tableHeaders: ['Month', 'Amount', 'Growth'],
          tableTitle: 'Monthly Trends (Last 6 months)',
          insights: [
            'Consistent growth across all months',
            'October shows the highest growth rate',
            'Year-over-year improvement of 23.7%',
            'Strong seasonal performance maintained'
          ]
        };
        break;
        
      case 'repayment':
        this.currentReport = {
          title: 'Repayment & Default Rates',
          subtitle: 'Performance metrics and risk assessment',
          icon: 'bi bi-bar-chart-fill',
          color: 'warning',
          metrics: [
            { value: '96.3%', label: 'Repayment Rate' },
            { value: '81', label: 'Total Loans' },
            { value: '78', label: 'Fully Repaid' },
            { value: '3', label: 'Defaulted' }
          ],
          tableData: [
            [{value: 'Dec 2024', class: ''}, {value: '78', class: 'text-success'}, {value: '2', class: 'text-warning'}, {value: '1', class: 'text-danger'}, {value: '96.3%', class: 'fw-semibold text-success'}],
            [{value: 'Nov 2024', class: ''}, {value: '75', class: 'text-success'}, {value: '3', class: 'text-warning'}, {value: '1', class: 'text-danger'}, {value: '94.9%', class: 'fw-semibold text-success'}],
            [{value: 'Oct 2024', class: ''}, {value: '72', class: 'text-success'}, {value: '4', class: 'text-warning'}, {value: '1', class: 'text-danger'}, {value: '93.5%', class: 'fw-semibold text-success'}],
            [{value: 'Sep 2024', class: ''}, {value: '68', class: 'text-success'}, {value: '5', class: 'text-warning'}, {value: '2', class: 'text-danger'}, {value: '90.7%', class: 'fw-semibold text-warning'}],
            [{value: 'Aug 2024', class: ''}, {value: '65', class: 'text-success'}, {value: '6', class: 'text-warning'}, {value: '1', class: 'text-danger'}, {value: '90.3%', class: 'fw-semibold text-warning'}],
            [{value: 'Jul 2024', class: ''}, {value: '59', class: 'text-success'}, {value: '8', class: 'text-warning'}, {value: '2', class: 'text-danger'}, {value: '85.5%', class: 'fw-semibold text-warning'}]
          ],
          tableHeaders: ['Month', 'Repaid', 'Overdue', 'Defaulted', 'Rate'],
          tableTitle: 'Monthly Performance (Last 6 months)',
          insights: [
            'Repayment rate improved from 85.5% to 96.3%',
            'Default rates remain consistently low',
            'Strong recovery in recent months',
            'Risk management strategies are effective'
          ]
        };
        break;
        
      case 'revenue':
        this.currentReport = {
          title: 'Interest Revenue',
          subtitle: 'Monthly revenue breakdown by loan type',
          icon: 'bi bi-cash-stack',
          color: 'success',
          metrics: [
            { value: '$2.58M', label: 'Annual Revenue' },
            { value: '$215K', label: 'Monthly Average' },
            { value: '+8.8%', label: 'Growth Trend' },
            { value: '4', label: 'Loan Types' }
          ],
          chartData: [
            { label: 'Business Loans', value: '$88,000', percentage: 34, count: 'Latest Month', amount: '34% of total' },
            { label: 'Home Loans', value: '$82,000', percentage: 32, count: 'Latest Month', amount: '32% of total' },
            { label: 'Personal Loans', value: '$65,000', percentage: 25, count: 'Latest Month', amount: '25% of total' },
            { label: 'Education Loans', value: '$23,000', percentage: 9, count: 'Latest Month', amount: '9% of total' }
          ],
          chartTitle: 'Revenue by Loan Type (Latest Month)',
          insights: [
            'Business loans generate the highest revenue',
            'Home loans provide stable income stream',
            'Personal loans show strong growth potential',
            'Education loans have niche market appeal'
          ]
        };
        break;
        
      case 'risk':
        this.currentReport = {
          title: 'Risk Analysis',
          subtitle: 'Regional risk assessment and monitoring',
          icon: 'bi bi-exclamation-triangle-fill',
          color: 'danger',
          metrics: [
            { value: '14.8%', label: 'Overall Risk Score' },
            { value: '2,460', label: 'Total Loans' },
            { value: '238', label: 'Overdue Loans' },
            { value: '112', label: 'Defaulted Loans' }
          ],
          tableData: [
            [{value: 'Central Region', class: ''}, {value: '350', class: ''}, {value: '290', class: 'text-success'}, {value: '42', class: 'text-warning'}, {value: '17.1%', class: 'fw-semibold text-danger'}],
            [{value: 'East Region', class: ''}, {value: '380', class: ''}, {value: '320', class: 'text-success'}, {value: '40', class: 'text-warning'}, {value: '15.8%', class: 'fw-semibold text-warning'}],
            [{value: 'North Region', class: ''}, {value: '450', class: ''}, {value: '380', class: 'text-success'}, {value: '45', class: 'text-warning'}, {value: '15.6%', class: 'fw-semibold text-warning'}],
            [{value: 'Northeast Region', class: ''}, {value: '280', class: ''}, {value: '240', class: 'text-success'}, {value: '28', class: 'text-warning'}, {value: '14.3%', class: 'fw-semibold text-warning'}],
            [{value: 'West Region', class: ''}, {value: '480', class: ''}, {value: '420', class: 'text-success'}, {value: '38', class: 'text-warning'}, {value: '12.5%', class: 'fw-semibold text-success'}],
            [{value: 'South Region', class: ''}, {value: '520', class: ''}, {value: '460', class: 'text-success'}, {value: '35', class: 'text-warning'}, {value: '11.5%', class: 'fw-semibold text-success'}]
          ],
          tableHeaders: ['Region', 'Total', 'Active', 'Overdue', 'Risk Score'],
          tableTitle: 'Regional Risk Assessment',
          insights: [
            'Central Region requires immediate attention',
            'South Region shows the best performance',
            'Risk scores vary significantly by region',
            'Targeted interventions needed for high-risk areas'
          ]
        };
        break;
        
      case 'segmentation':
        this.currentReport = {
          title: 'Customer Segmentation',
          subtitle: 'Loan distribution by customer type',
          icon: 'bi bi-people-fill',
          color: 'secondary',
          metrics: [
            { value: '455', label: 'Total Customers' },
            { value: '$8.4M', label: 'Total Loan Amount' },
            { value: '5', label: 'Customer Types' },
            { value: '$18.5K', label: 'Avg Loan Size' }
          ],
          chartData: [
            { label: 'Salaried Employees', value: '45%', percentage: 45, count: '180 customers', amount: '$3.2M' },
            { label: 'Self-Employed', value: '39%', percentage: 39, count: '95 customers', amount: '$2.8M' },
            { label: 'Business Owners', value: '17%', percentage: 17, count: '35 customers', amount: '$1.2M' },
            { label: 'Students', value: '11%', percentage: 11, count: '120 customers', amount: '$800K' },
            { label: 'Retirees', value: '6%', percentage: 6, count: '25 customers', amount: '$400K' }
          ],
          chartTitle: 'Distribution by Customer Type',
          insights: [
            'Salaried employees are the largest segment',
            'Business owners have the highest average loan size',
            'Students represent a growing market opportunity',
            'Retirees show conservative borrowing patterns'
          ]
        };
        break;
        
      case 'funnel':
        this.currentReport = {
          title: 'Approval Funnel',
          subtitle: 'Conversion rates and process efficiency',
          icon: 'bi bi-funnel-fill',
          color: 'dark',
          metrics: [
            { value: '1,250', label: 'Applications' },
            { value: '73.6%', label: 'Conversion Rate' },
            { value: '920', label: 'Active Loans' },
            { value: '5', label: 'Funnel Stages' }
          ],
          chartData: [
            { label: 'Applications Received', value: '1,250', percentage: 100, count: '100%', amount: 'Base' },
            { label: 'Applications Reviewed', value: '1,180', percentage: 94.4, count: '94.4%', amount: '94.4%' },
            { label: 'Applications Approved', value: '1,050', percentage: 84, count: '89%', amount: '84%' },
            { label: 'Loans Disbursed', value: '980', percentage: 78.4, count: '93.3%', amount: '78.4%' },
            { label: 'Active Loans', value: '920', percentage: 73.6, count: '93.9%', amount: '73.6%' }
          ],
          chartTitle: 'Funnel Stages and Conversion Rates',
          insights: [
            'Strong conversion rate at each stage',
            'Review process is highly efficient',
            'Approval rate shows good selectivity',
            'Final activation rate is excellent'
          ]
        };
        break;
        
      default:
        console.log('Report not found');
        return;
    }

    // Show the modal
    const modal = document.getElementById('reportModal');
    if (modal) {
      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
  }

  // Export report functionality
  exportReport() {
    console.log(`Exporting ${this.currentReport.title} report...`);
    // Implementation for report export
  }
}
