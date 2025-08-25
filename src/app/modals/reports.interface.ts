export interface RepaymentTransaction {
  id: number;
  date: string;
  customer: string;
  loanId: string;
  amount: number;
  status: string;
}

export interface KPIMetric {
  id: number;
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color: string;
}

export interface LoanPortfolioItem {
  id: number;
  type: string;
  amount: number;
  count: number;
  percentage: number;
  status: string;
}

export interface DisbursementTrend {
  id: number;
  month: string;
  currentYear: number;
  previousYear: number;
  growth: number;
}

export interface RepaymentRate {
  id: number;
  month: string;
  fullyRepaid: number;
  overdue: number;
  defaulted: number;
  total: number;
  repaymentRate: number;
}

export interface InterestRevenue {
  id: number;
  month: string;
  homeLoans: number;
  personalLoans: number;
  businessLoans: number;
  educationLoans: number;
  total: number;
}

export interface RiskAnalysis {
  id: number;
  region: string;
  totalLoans: number;
  activeLoans: number;
  overdueLoans: number;
  defaultedLoans: number;
  riskScore: number;
}

export interface CustomerSegment {
  id: number;
  segment: string;
  loanAmount: number;
  customerCount: number;
  averageLoanSize: number;
  percentage: number;
}

export interface ApprovalFunnel {
  id: number;
  stage: string;
  count: number;
  percentage: number;
  conversionRate: number;
}

export interface ReportData {
  id: number;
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
