import { CanActivateFn, Router } from '@angular/router';
import {inject} from '@angular/core';
import { AuthService } from '../services/auth.service';


export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['expectedRole'];
  const user = authService.getCurrentUser();

  if(user && user.role === expectedRole){
    return true;
  } else {
    authService.logout();
    return false;
  }
};
