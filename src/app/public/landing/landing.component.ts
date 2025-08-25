import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from '../login/login.component';
import { RegisterComponent } from '../register/register.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { LandingService } from '../../services/landing.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, LoginComponent, RegisterComponent, FooterComponent, FormsModule, ReactiveFormsModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent {
  showLogin = false;
  showRegister = false;

  features: any[] = [];
  testimonials: any[] = [];
  stats: any[] = [];

  constructor(private landingService: LandingService) {}

  ngOnInit(): void {
    this.landingService.getFeatures().subscribe(data => this.features = data);
    this.landingService.getTestimonials().subscribe(data => this.testimonials = data);
    this.landingService.getStats().subscribe(data => this.stats = data);
  }

  openOffcanvas(type: 'login' | 'register') {
    this.showLogin = type === 'login';
    this.showRegister = type === 'register';
  }

  switchToRegister() {
    this.showLogin = false;
    this.showRegister = true;
  }
  switchToLogin() {
    this.showLogin = true;
    this.showRegister = false;
  }  
}
