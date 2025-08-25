import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['expectedRole']; // coming from route data
  const user = authService.getCurrentUser();

  if (user && user.role === expectedRole) {
    return true;
  }
  router.navigate(['/']);
  return false;
};
