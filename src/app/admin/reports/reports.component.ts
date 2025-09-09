import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { ReportsService } from '../../services/reports.service';
import {
  RepaymentTransaction,
  KPIMetric,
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
    // Initialize KPI metrics locally (values updated after loading repayment history)
    this.kpiMetrics = [
      { id: 1, title: 'Total Repayments', value: '$0', subtitle: '0 transactions', icon: 'bi bi-currency-dollar', color: 'primary' },
      { id: 2, title: 'Unique Customers', value: '0', subtitle: 'active repayers', icon: 'bi bi-people', color: 'info' },
      { id: 3, title: 'Average Repayment', value: '$0', subtitle: 'per transaction', icon: 'bi bi-graph-up', color: 'warning' },
      { id: 4, title: 'This Month', value: '$0', subtitle: 'this month total', icon: 'bi bi-calendar', color: 'success' },
    ];

    // Load repayment history with initial filters
    this.reportsService.getFilteredRepaymentHistory('All Time', 'All Customers').subscribe({
      next: (data) => {
        this.repaymentHistory = Array.isArray(data) ? data : [];
        // Update KPI metrics after loading repayment history
        this.updateKPIMetrics();
      },
      error: (error) => {
        console.error('Error loading repayment history:', error);
        this.repaymentHistory = [];
        this.updateKPIMetrics();
      }
    });

    // Load users for customer filters (single source of truth)
    this.reportsService.getUsers().subscribe({
      next: (users) => {
        if (Array.isArray(users)) {
          const userNames = users.map(u => u.name).filter(Boolean);
          this.customerFilters = ['All Customers', ...Array.from(new Set(userNames))];
        } else {
          this.customerFilters = ['All Customers'];
        }
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.customerFilters = ['All Customers'];
      }
    });
  }

  // Component properties - will be populated by service
  kpiMetrics: KPIMetric[] = [];
  repaymentHistory: RepaymentTransaction[] = [];

  // Filter states
  selectedTimeFilter = 'All Time';
  selectedCustomerFilter = 'All Customers';

  // Dynamic filters - will be populated from service
  timeFilters = ['All Time', 'Last 30 Days', 'Last 90 Days', 'This Year', 'Last Year'];
  customerFilters: string[] = ['All Customers'];

  // Modal state
  currentReport: ReportData = {
    id: 0,
    title: '',
    subtitle: '',
    icon: '',
    color: 'primary',
    metrics: [],
    chartData: [],
    tableData: [],
    tableHeaders: [],
    insights: []
  };

  // Methods
  exportCSV() {
    const filteredData = this.getFilteredRepaymentHistory();
    const filename = `repayment_history_${this.selectedTimeFilter.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    this.reportsService.exportCSV(filteredData, filename);
  }

  exportPDF() {
    const filteredData = this.getFilteredRepaymentHistory();
    const filename = `repayment_history_${this.selectedTimeFilter.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    this.reportsService.exportPDF(filteredData, filename);
  }

  formatCurrency(amount: number): string {
    return `$${amount.toLocaleString()}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  }

  // Get filtered data - now returns the already filtered data from backend
  getFilteredRepaymentHistory(): RepaymentTransaction[] {
    return this.repaymentHistory;
  }

  // Calculate total metrics
  getTotalMetrics() {
    const filteredData = this.getFilteredRepaymentHistory();
    
    // Ensure filteredData is an array
    if (!Array.isArray(filteredData)) {
      return {
        totalRepayments: 0,
        uniqueCustomers: 0,
        averageRepayment: 0
      };
    }
    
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
      if (Array.isArray(this.repaymentHistory)) {
        const currentMonthData = this.repaymentHistory.filter(item => {
          const itemDate = new Date(item.date);
          const now = new Date();
          return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
        });
        const thisMonthTotal = currentMonthData.reduce((sum, item) => sum + item.amount, 0);
        this.kpiMetrics[3].value = `$${thisMonthTotal.toLocaleString()}`;
        this.kpiMetrics[3].subtitle = 'this month total';
      } else {
        this.kpiMetrics[3].value = '$0';
        this.kpiMetrics[3].subtitle = 'this month total';
      }
    }
  }

  // Handle filter changes
  onFilterChange() {
    // Call backend with new filters
    this.reportsService.getFilteredRepaymentHistory(this.selectedTimeFilter, this.selectedCustomerFilter).subscribe({
      next: (data) => {
        this.repaymentHistory = Array.isArray(data) ? data : [];
        // Update KPI metrics after loading filtered repayment history
        this.updateKPIMetrics();
      },
      error: (error) => {
        console.error('Error loading filtered repayment history:', error);
        this.repaymentHistory = [];
        this.updateKPIMetrics();
      }
    });
  }

  // Show specific analytics report with beautiful modal
  showReport(reportType: string) {
    // Fetch report data from service
    this.reportsService.getReportData(reportType).subscribe({
      next: (data) => {
        this.currentReport = {
          ...data,
          metrics: data.metrics || [],
          chartData: data.chartData || [],
          tableData: data.tableData || [],
          tableHeaders: data.tableHeaders || [],
          insights: data.insights || []
        };
        // Show the modal
        const modal = document.getElementById('reportModal');
        if (modal) {
          const bootstrapModal = new (window as any).bootstrap.Modal(modal);
          bootstrapModal.show();
        }
      },
      error: (error) => {
        console.error('Error fetching report data:', error);
        alert('Unable to load report data. Please ensure the backend server is running.');
      }
    });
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

  // Export report as PDF using jsPDF
  exportReportAsPDF(reportData: any) {
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(20);
      doc.text(reportData.title, 20, 20);
      
      // Add subtitle
      doc.setFontSize(14);
      doc.text(reportData.subtitle, 20, 30);
      
      // Add generation date
      doc.setFontSize(10);
      doc.text(`Generated: ${reportData.generatedDate} ${reportData.generatedTime}`, 20, 40);
      
      let yPosition = 60;
      
      // Add metrics
      if (reportData.metrics && reportData.metrics.length > 0) {
        doc.setFontSize(16);
        doc.text('Key Metrics', 20, yPosition);
        yPosition += 15;
        
        doc.setFontSize(10);
        reportData.metrics.forEach((metric: any) => {
          doc.text(`${metric.label}: ${metric.value}`, 20, yPosition);
          yPosition += 10;
        });
        yPosition += 10;
      }
      
      // Add chart data
      if (reportData.chartData && reportData.chartData.length > 0) {
        doc.setFontSize(16);
        doc.text(reportData.chartTitle || 'Chart Data', 20, yPosition);
        yPosition += 15;
        
        doc.setFontSize(10);
        reportData.chartData.forEach((item: any) => {
          doc.text(`${item.label}: ${item.value} (${item.percentage}%)`, 20, yPosition);
          yPosition += 10;
        });
        yPosition += 10;
      }
      
      // Add table data
      if (reportData.tableData && reportData.tableData.length > 0) {
        doc.setFontSize(16);
        doc.text(reportData.tableTitle || 'Table Data', 20, yPosition);
        yPosition += 15;
        
        // Add table headers
        if (reportData.tableHeaders && reportData.tableHeaders.length > 0) {
          doc.setFontSize(10);
          const headerText = reportData.tableHeaders.join(' | ');
          doc.text(headerText, 20, yPosition);
          yPosition += 10;
          doc.line(20, yPosition, 190, yPosition);
          yPosition += 5;
        }
        
        // Add table rows
        doc.setFontSize(9);
        reportData.tableData.forEach((row: any[]) => {
          if (yPosition > 280) { // Start new page if needed
            doc.addPage();
            yPosition = 20;
          }
          const rowText = row.map((cell: any) => cell.value).join(' | ');
          doc.text(rowText, 20, yPosition);
          yPosition += 8;
        });
        yPosition += 10;
      }
      
      // Add insights
      if (reportData.insights && reportData.insights.length > 0) {
        doc.setFontSize(16);
        doc.text('Key Insights', 20, yPosition);
        yPosition += 15;
        
        doc.setFontSize(10);
        reportData.insights.forEach((insight: string) => {
          if (yPosition > 280) { // Start new page if needed
            doc.addPage();
            yPosition = 20;
          }
          doc.text(`• ${insight}`, 20, yPosition);
          yPosition += 10;
        });
      }
      
      // Save the PDF
      const filename = `${reportData.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);
    }).catch(() => {
      // Fallback to text file if jsPDF is not available
      const textContent = [
        reportData.title,
        reportData.subtitle,
        `Generated: ${reportData.generatedDate} ${reportData.generatedTime}`,
        '',
        ...(reportData.metrics || []).map((m: any) => `${m.label}: ${m.value}`),
        '',
        ...(reportData.insights || []).map((i: string) => `• ${i}`)
      ].join('\n');
      
      const blob = new Blob([textContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${reportData.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

}
