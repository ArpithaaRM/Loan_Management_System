import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { ReportsService } from '../../services/reports.service';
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
} from '../../modals/reports.interface';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  constructor(private reportsService: ReportsService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    // Load KPI metrics
    this.reportsService.getKPIMetrics().subscribe(data => {
      this.kpiMetrics = data;
    });

    // Load repayment history
    this.reportsService.getRepaymentHistoryExpanded().subscribe(data => {
      this.repaymentHistory = data;
      // Update KPI metrics after loading repayment history
      this.updateKPIMetrics();
    });

    // Load other data as needed
    this.reportsService.getLoanPortfolio().subscribe(data => {
      this.loanPortfolio = data;
    });

    this.reportsService.getLoanStatusDistribution().subscribe(data => {
      this.loanStatusDistribution = data;
    });

    this.reportsService.getDisbursementTrends().subscribe(data => {
      this.disbursementTrends = data;
    });

    this.reportsService.getRepaymentRates().subscribe(data => {
      this.repaymentRates = data;
    });

    this.reportsService.getInterestRevenue().subscribe(data => {
      this.interestRevenue = data;
    });

    this.reportsService.getRiskAnalysis().subscribe(data => {
      this.riskAnalysis = data;
    });

    this.reportsService.getCustomerSegments().subscribe(data => {
      this.customerSegments = data;
    });

    // Load users for customer filters (single source of truth)
    this.reportsService.getUsers().subscribe(users => {
      const userNames = users.map(u => u.name).filter(Boolean);
      this.customerFilters = ['All Customers', ...Array.from(new Set(userNames))];
    });

    this.reportsService.getApprovalFunnel().subscribe(data => {
      this.approvalFunnel = data;
    });
  }

  // Component properties - will be populated by service
  kpiMetrics: KPIMetric[] = [];
  repaymentHistory: RepaymentTransaction[] = [];
  loanPortfolio: LoanPortfolioItem[] = [];
  loanStatusDistribution: LoanPortfolioItem[] = [];
  disbursementTrends: DisbursementTrend[] = [];
  repaymentRates: RepaymentRate[] = [];
  interestRevenue: InterestRevenue[] = [];
  riskAnalysis: RiskAnalysis[] = [];
  customerSegments: CustomerSegment[] = [];
  approvalFunnel: ApprovalFunnel[] = [];

  // Filter states
  selectedTimeFilter = 'All Time';
  selectedCustomerFilter = 'All Customers';

  // Dynamic filters - will be populated from service
  timeFilters = ['All Time', 'This Month', 'Last Month', 'This Year'];
  customerFilters: string[] = ['All Customers'];

  // Modal state
  currentReport: ReportData = {
    id: 0,
    title: '',
    subtitle: '',
    icon: '',
    color: 'primary'
  };

  // Methods
  exportCSV() {
    const filteredData = this.getFilteredRepaymentHistory();
    const filename = `repayment_history_${this.selectedTimeFilter.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    this.reportsService.exportCSV(filteredData, filename);
  }

  exportPDF() {
    const filteredData = this.getFilteredRepaymentHistory();
    const filename = `repayment_history_${this.selectedTimeFilter.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.html`;
    this.reportsService.exportPDF(filteredData, filename);
  }

  formatCurrency(amount: number): string {
    return `$${amount.toLocaleString()}`;
  }

  // Get filtered data based on selected filters
  getFilteredRepaymentHistory(): RepaymentTransaction[] {
    let filtered = this.repaymentHistory;
    
    // Apply time filter
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    switch (this.selectedTimeFilter) {
      case 'This Month':
        filtered = filtered.filter(item => {
          const itemDate = new Date(item.date);
          const matches = itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
          return matches;
        });
        break;
      case 'Last Month':
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        filtered = filtered.filter(item => {
          const itemDate = new Date(item.date);
          const matches = itemDate.getMonth() === lastMonth && itemDate.getFullYear() === lastMonthYear;
          return matches;
        });
        break;
      case 'This Year':
        filtered = filtered.filter(item => {
          const itemDate = new Date(item.date);
          const matches = itemDate.getFullYear() === currentYear;
          return matches;
        });
        break;
      case 'All Time':
      default:
        break;
    }
    
    // Apply customer filter
    if (this.selectedCustomerFilter !== 'All Customers') {
      filtered = filtered.filter(item => {
        const matches = item.customer === this.selectedCustomerFilter;
        return matches;
      });
    }
    
    return filtered;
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
    
    if (this.kpiMetrics.length >= 4) {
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
  }

  // Handle filter changes
  onFilterChange() {
    this.updateKPIMetrics();
  }

  // Show specific analytics report with beautiful modal
  showReport(reportType: string) {
    // Fetch report data from service - no fallback, only db.json data
    this.reportsService.getReportData(reportType).subscribe(
      (data) => {
        this.currentReport = data;
    // Show the modal
    const modal = document.getElementById('reportModal');
    if (modal) {
      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
      },
      (error) => {
        console.error('Error fetching report data:', error);
        // No fallback - user should ensure JSON server is running
        alert('Unable to load report data. Please ensure the JSON server is running.');
      }
    );
  }

  // Export report functionality
  exportReport() {
    if (!this.currentReport) {
      console.warn('No report data available for export');
      return;
    }

    // Create a comprehensive report data structure
    const reportData = this.prepareReportDataForExport();
    
    // Ask user for export preference
    const exportType = this.getExportPreference();
    
    if (exportType === 'csv') {
      this.exportReportAsCSV(reportData);
    } else if (exportType === 'pdf') {
      this.exportReportAsPDF(reportData);
    }
  }

  // Get user export preference
  private getExportPreference(): string {
    // You can enhance this to show a modal or dropdown
    // For now, defaulting to CSV as it's more reliable
    return 'csv';
    
    // Alternative: Show a simple prompt
    // const preference = prompt('Choose export format (csv/pdf):', 'csv');
    // return preference?.toLowerCase() === 'pdf' ? 'pdf' : 'csv';
  }

  // Prepare report data for export
  prepareReportDataForExport(): any {
    const report = this.currentReport;
    const exportData = {
      title: report.title,
      subtitle: report.subtitle,
      generatedDate: new Date().toLocaleDateString(),
      generatedTime: new Date().toLocaleTimeString(),
      metrics: report.metrics || [],
      chartData: report.chartData || [],
      tableData: report.tableData || [],
      tableHeaders: report.tableHeaders || [],
      insights: report.insights || []
    };

    return exportData;
  }

  // Export report as CSV
  exportReportAsCSV(reportData: any) {
    let csvContent = '';
    
    // Add header
    csvContent += `"${reportData.title}"\n`;
    csvContent += `"${reportData.subtitle}"\n`;
    csvContent += `"Generated: ${reportData.generatedDate} ${reportData.generatedTime}"\n\n`;
    
    // Add metrics
    if (reportData.metrics.length > 0) {
      csvContent += '"Key Metrics"\n';
      csvContent += '"Metric","Value"\n';
      reportData.metrics.forEach((metric: any) => {
        csvContent += `"${metric.label}","${metric.value}"\n`;
      });
      csvContent += '\n';
    }
    
    // Add chart data
    if (reportData.chartData.length > 0) {
      csvContent += `"${reportData.chartTitle || 'Chart Data'}"\n`;
      csvContent += '"Label","Value","Percentage","Count","Amount"\n';
      reportData.chartData.forEach((item: any) => {
        csvContent += `"${item.label}","${item.value}","${item.percentage}%","${item.count}","${item.amount}"\n`;
      });
      csvContent += '\n';
    }
    
    // Add table data
    if (reportData.tableData.length > 0) {
      csvContent += `"${reportData.tableTitle || 'Table Data'}"\n`;
      if (reportData.tableHeaders.length > 0) {
        csvContent += reportData.tableHeaders.map((header: string) => `"${header}"`).join(',') + '\n';
      }
      reportData.tableData.forEach((row: any[]) => {
        const csvRow = row.map((cell: any) => `"${cell.value}"`).join(',');
        csvContent += csvRow + '\n';
      });
      csvContent += '\n';
    }
    
    // Add insights
    if (reportData.insights.length > 0) {
      csvContent += '"Key Insights"\n';
      reportData.insights.forEach((insight: string, index: number) => {
        csvContent += `"${index + 1}","${insight}"\n`;
      });
    }
    
    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportData.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Export report as PDF (basic implementation)
  exportReportAsPDF(reportData: any) {
    // This is a basic PDF export implementation
    // For production, you might want to use a library like jsPDF or html2pdf
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const reportHTML = this.generateReportHTML(reportData);
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${reportData.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .section { margin-bottom: 25px; }
            .section-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; color: #333; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .metric { display: inline-block; margin: 10px; padding: 15px; background-color: #f8f9fa; border-radius: 5px; text-align: center; min-width: 120px; }
            .metric-value { font-size: 24px; font-weight: bold; color: #007bff; }
            .metric-label { font-size: 12px; color: #666; margin-top: 5px; }
            .insight { margin: 5px 0; padding-left: 20px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          ${reportHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  }

  // Generate HTML for PDF export
  private generateReportHTML(reportData: any): string {
    let html = `
      <div class="header">
        <h1>${reportData.title}</h1>
        <h3>${reportData.subtitle}</h3>
        <p>Generated: ${reportData.generatedDate} ${reportData.generatedTime}</p>
      </div>
    `;
    
    // Add metrics
    if (reportData.metrics.length > 0) {
      html += '<div class="section">';
      html += '<div class="section-title">Key Metrics</div>';
      reportData.metrics.forEach((metric: any) => {
        html += `
          <div class="metric">
            <div class="metric-value">${metric.value}</div>
            <div class="metric-label">${metric.label}</div>
          </div>
        `;
      });
      html += '</div>';
    }
    
    // Add chart data
    if (reportData.chartData.length > 0) {
      html += '<div class="section">';
      html += `<div class="section-title">${reportData.chartTitle || 'Chart Data'}</div>`;
      html += '<table>';
      html += '<tr><th>Label</th><th>Value</th><th>Percentage</th><th>Count</th><th>Amount</th></tr>';
      reportData.chartData.forEach((item: any) => {
        html += `<tr><td>${item.label}</td><td>${item.value}</td><td>${item.percentage}%</td><td>${item.count}</td><td>${item.amount}</td></tr>`;
      });
      html += '</table></div>';
    }
    
    // Add table data
    if (reportData.tableData.length > 0) {
      html += '<div class="section">';
      html += `<div class="section-title">${reportData.tableTitle || 'Table Data'}</div>`;
      html += '<table>';
      if (reportData.tableHeaders.length > 0) {
        html += '<tr>' + reportData.tableHeaders.map((header: string) => `<th>${header}</th>`).join('') + '</tr>';
      }
      reportData.tableData.forEach((row: any[]) => {
        html += '<tr>' + row.map((cell: any) => `<td>${cell.value}</td>`).join('') + '</tr>';
      });
      html += '</table></div>';
    }
    
    // Add insights
    if (reportData.insights.length > 0) {
      html += '<div class="section">';
      html += '<div class="section-title">Key Insights</div>';
      reportData.insights.forEach((insight: string) => {
        html += `<div class="insight">• ${insight}</div>`;
      });
      html += '</div>';
    }
    
    return html;
  }
}
