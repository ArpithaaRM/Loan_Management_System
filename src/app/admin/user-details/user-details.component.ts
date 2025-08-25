import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { UserDetails } from '../../modals/adminApprovalModels';
@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.css']
})
export class UserDetailsComponent implements OnInit {
  userDetails: UserDetails | null = null;
  userId: string = '';
  error: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.userId = params.get('id') || '';
      if (this.userId) {
        this.loadUserDetails();
      }
    });
  }

  loadUserDetails(): void {
    this.adminService.getUserDetails(this.userId).subscribe({
      next: (details) => {
        this.userDetails = details;
      },
      error: (error) => {
        console.error('Error loading user details:', error);
        this.error = 'Failed to load user details. Please try again.';
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/approve']);
  }

  getLoanStatusClass(status: string): string {
    switch (status) {
      case 'Active':
        return 'bg-success';
      case 'Closed':
        return 'bg-primary';
      case 'Rejected':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }
}