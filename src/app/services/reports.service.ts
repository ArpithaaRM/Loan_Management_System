import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RepaymentTransaction,
  ReportData
} from '../modals/reports.interface';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private baseUrl = 'http://localhost:5000';

  constructor(private http: HttpClient) { }

  // Removed static analytics endpoints (kpiMetrics, loanPortfolio, etc.) in favor of live computation

  // Filtered Repayment History - now calls backend API
  getFilteredRepaymentHistory(timeFilter: string, customerFilter: string): Observable<RepaymentTransaction[]> {
    const params = new URLSearchParams();
    if (timeFilter) params.append('timeFilter', timeFilter);
    if (customerFilter) params.append('customerFilter', customerFilter);
    
    return this.http.get<RepaymentTransaction[]>(`${this.baseUrl}/api/reports/repayments/history?${params.toString()}`);
  }

  // Get specific report data - now calls backend API
  getReportData(reportType: string): Observable<ReportData> {
    return this.http.get<ReportData>(`${this.baseUrl}/api/reports/${reportType}`);
  }


  // Get users for customer filters
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/api/admin/users`);
  }

  // Format date for export
  private formatDateForExport(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date for export:', error);
      return dateString;
    }
  }

  // Export data
  exportCSV(data: RepaymentTransaction[], filename: string): void {
    const headers = ['Date', 'Customer', 'Loan ID', 'Amount', 'Status'];
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        this.formatDateForExport(row.date),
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
    // Create a proper PDF using jsPDF
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(20);
      doc.text('Repayment History Report', 20, 20);
      
      // Add generation date
      doc.setFontSize(12);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
      
      // Add table headers
      doc.setFontSize(10);
      doc.text('Date', 20, 50);
      doc.text('Customer', 50, 50);
      doc.text('Loan ID', 100, 50);
      doc.text('Amount', 140, 50);
      doc.text('Status', 180, 50);
      
      // Add horizontal line
      doc.line(20, 55, 190, 55);
      
      // Add data rows
      let yPosition = 65;
      data.forEach((row, index) => {
        if (yPosition > 280) { // Start new page if needed
          doc.addPage();
          yPosition = 20;
        }
        
        doc.text(this.formatDateForExport(row.date), 20, yPosition);
        doc.text(row.customer, 50, yPosition);
        doc.text(row.loanId, 100, yPosition);
        doc.text(`$${row.amount.toLocaleString()}`, 140, yPosition);
        doc.text(row.status, 180, yPosition);
        
        yPosition += 10;
      });
      
      // Save the PDF
      doc.save(filename.replace('.html', '.pdf'));
    }).catch(() => {
      // Fallback to simple text file if jsPDF is not available
      const textContent = [
        'Repayment History Report',
        `Generated on: ${new Date().toLocaleDateString()}`,
        '',
        'Date\tCustomer\tLoan ID\tAmount\tStatus',
        ...data.map(row => `${this.formatDateForExport(row.date)}\t${row.customer}\t${row.loanId}\t$${row.amount.toLocaleString()}\t${row.status}`)
      ].join('\n');
      
      const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
      link.download = filename.replace('.html', '.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    });
  }
}
