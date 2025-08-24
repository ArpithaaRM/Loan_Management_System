import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../modals/user';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  @Output() register = new EventEmitter<any>();
  @Output() switchToLogin = new EventEmitter<void>();

  registerForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private router: Router, private authService: AuthService) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required]
    });
  }
  
  onSubmit(): void {
    if (this.registerForm.valid) {
      const { name, email, phone, password, confirmPassword } = this.registerForm.value;

      if (password !== confirmPassword) {
        this.errorMessage = 'Passwords do not match';
        return;
      }
  

      this.authService.getUsers().subscribe(users => {
        const emailExists = users.some(user => user.email === email);
  
        if (emailExists) {
          this.errorMessage = 'Email already registered. Please login instead.';
          this.registerForm.reset();
          return;
        }

        const newUser: User = {
          name,
          email,
          phone,
          password,
          role: "user", 
          details: {
            monthlyIncome: 0,
            employmentStatus: "",
            creditScore: 0,
            dateJoined: "",
            address: "",
            dob: "",
            aadharNumber: "",
            occupation: ""
          }
        };
  
        this.authService.registerUser(newUser).subscribe({
          next: () => {
            alert('Registration successful! Please login.');
            this.switchToLogin.emit(); // switch back to login component
          },
          error: () => {
            this.errorMessage = 'Registration failed. Please try again.';
          }
        });
      });
    } else {
      this.registerForm.markAllAsTouched();
    }
  }
  


  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
}


