import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { map} from 'rxjs/operators';
import { User } from '../modals/user';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/users';

  constructor(private http: HttpClient, private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {}

  registerUser(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user).pipe(
      catchError(err => {
        console.error('Registration failed',  err);
        return throwError(() => err);
      })
    );
  }

  login(email: string, password:string) : Observable<User | null> {
    return this.http.get<any[]>(`${this.apiUrl}?email=${email}&password=${password}`).pipe(
      map(users => {
        if(users.length>0){
          const user = users[0];
          // Save to localStorage
          this.setCurrentUser(user);
          return user;
        }
        return null;
      }),
      catchError(err => {
        console.log('Login failed', err);
        return throwError(() => err);
      })
    );
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }


  setCurrentUser(user: User) {
    if(isPlatformBrowser(this.platformId)){
      localStorage.setItem('loggedInUser', JSON.stringify(user));
      localStorage.setItem('loggedInUserId', user.id!);
    }
  }

  getCurrentUser(): any {
    if(isPlatformBrowser(this.platformId)){
      const user = localStorage.getItem('loggedInUser');
      return user ? JSON.parse(user) : null;
    }
  }
  
  logout() {
    if(isPlatformBrowser(this.platformId)){
      localStorage.removeItem('loggedInUserId');
      localStorage.removeItem('loggedInUser');
      this.router.navigate(['/']);
    }
  }

}