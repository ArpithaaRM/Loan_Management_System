import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  imports: [
    CommonModule,        
    ReactiveFormsModule,
    RouterModule
  ],
  standalone: true
})
export class ProfileComponent implements OnInit {
  activeTab: 'profile' | 'security' = 'profile';
  user: any;
  editMode: boolean = false; 
  profileForm: FormGroup;
  passwordForm: FormGroup;
  private originalProfileData: any;

  constructor(private fb: FormBuilder, private userService: UserService,  @Inject(PLATFORM_ID) private platformId: Object) {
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
    if (isPlatformBrowser(this.platformId)) {   // ✅ Safe check
      const userId = localStorage.getItem('loggedInUserId');

      if (userId) {
        this.userService.getUser(userId).subscribe({
          next: (res) => {
            console.log("User fetched:", res);
            this.user = res;

            this.profileForm.patchValue({
              name: res.name,
              email: res.email,
              phone: res.phone,
              dateJoined: res.details?.dateJoined,
              address: res.details?.address
            });
          },
          error: (err) => console.error("❌ Error fetching user:", err)
        });
      } else {
        console.warn("⚠️ No loggedInUserId found in localStorage.");
      }
    }
  }

  enableEdit() {
    this.editMode = true;
    this.profileForm.get('name')?.enable();
    this.profileForm.get('email')?.enable();
    this.profileForm.get('address')?.enable();
  }

   cancelEdit() {
    this.editMode = false;
    this.profileForm.patchValue(this.originalProfileData); // restore snapshot
    this.profileForm.disable(); // lock again
  }

  saveProfile() {
    if (this.profileForm.valid) {
      const updatedData = {
        ...this.user,
        name: this.profileForm.value.name,
        email: this.profileForm.value.email,
        phone: this.profileForm.value.phone,
        details: {
          ...this.user.details,
          dateJoined: this.profileForm.value.dateJoined,
          address: this.profileForm.value.address
        }
      };

      this.userService.updateUser(this.user.id, updatedData).subscribe({
        next: (res) => {
          this.user = res;
          this.editMode = false;

          // Disable fields again
          this.profileForm.get('name')?.disable();
          this.profileForm.get('email')?.disable();
          this.profileForm.get('phone')?.disable();
          this.profileForm.get('dateJoined')?.disable();
          this.profileForm.get('address')?.disable();

          alert('✅ Profile updated successfully');
        }
      });
    }
  }

  updatePassword(): void {
    if (this.passwordForm.valid) {
      const { currentPassword, newPassword } = this.passwordForm.value;

      // Check old password (client-side)
      if (currentPassword !== this.user.password) {
        alert('Current password is incorrect');
        return;
      }

      const updatedData = {
        ...this.user,
        password: newPassword 
      };

      this.userService.updateUser(this.user.id, updatedData).subscribe({
        next: () => {
          this.user.password = newPassword;
          alert('Password updated successfully');
          this.passwordForm.reset();
        },
        error: (err) => alert(' Failed to update password: ' + err.message)
      });
    }
  }

  private passwordsMatch(form: FormGroup) {
    const newPassword = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { mismatch: true };
  }
}
