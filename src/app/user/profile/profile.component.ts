import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from "../../services/auth.service";


@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  standalone: true
})
export class ProfileComponent implements OnInit {
  activeTab: 'profile' | 'security' = 'profile';
  user: any;
  editMode = false;
  profileForm: FormGroup;
  passwordForm: FormGroup;
  private originalProfileData: any;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Profile form
    this.profileForm = this.fb.group({
      name: [{ value: '', disabled: true }, Validators.required],
      email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      phone: [{ value: '', disabled: true }],
      dateJoined: [{ value: '', disabled: true }],
      address: [{ value: '', disabled: true }]
    });

    // Password form
    this.passwordForm = this.fb.group(
      {
        currentPassword: ['', Validators.required],
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required]
      },
      { validators: this.passwordsMatch }
    );
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const userId = this.authService.getCurrentUserId();
      if (userId) {
        this.userService.getUser(userId).subscribe({
          next: (res) => {
            this.user = res;
            this.originalProfileData = { ...res }; 

            this.profileForm.patchValue({
              name: res.name,
              email: res.email,
              phone: res.phone,
              dateJoined: res.details?.dateJoined,
              address: res.details?.address
            });
          },
          error: (err) => console.error('Error fetching user:', err)
        });
      }
    }
  }

  getCreditStatus(score?: number): string {
  if (score === undefined || score === null) return '';
  if (score >= 750) return 'Good';
  if (score >= 600) return 'Fair';
  return 'Poor';
}


  enableEdit() {
    this.editMode = true;
    ['name', 'email', 'phone', 'address'].forEach((field) =>
      this.profileForm.get(field)?.enable()
    );
  }

  cancelEdit() {
    this.editMode = false;
    this.profileForm.patchValue(this.originalProfileData);
    this.profileForm.disable();
  }

  saveProfile() {
    if (this.profileForm.valid) {
      const updatedData = {
        ...this.user,
        name: this.profileForm.getRawValue().name,
        email: this.profileForm.getRawValue().email,
        phone: this.profileForm.getRawValue().phone,
        details: {
          ...this.user.details,
          address: this.profileForm.getRawValue().address,
          dateJoined: this.user.details?.dateJoined 
        }
      };

      this.userService.updateUser(this.user._id || this.user.id, updatedData).subscribe({
        next: (res) => {
          this.user = res;
          this.originalProfileData = { ...res };
          this.editMode = false;
          this.profileForm.disable();
          alert('Profile updated successfully');
        },
        error: (err) => alert('Failed to update profile: ' + err.message)
      });
    }
  }

  updatePassword(): void {
  if (this.passwordForm.valid) {
    const { currentPassword, newPassword } = this.passwordForm.value;

    this.userService.updatePassword(this.user._id || this.user.id, {
      currentPassword,
      newPassword
    }).subscribe({
      next: () => {
        alert('Password updated successfully');
        this.passwordForm.reset();
      },
      error: (err) => alert('Failed to update password: ' + err.error.message)
    });
  }
}

  private passwordsMatch(form: FormGroup) {
    return form.get('newPassword')?.value === form.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }
}
