import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  
  private _isLoading = signal<boolean>(false);
  
  // Public readonly signal
  readonly isLoading = this._isLoading.asReadonly();

  setLoading(loading: boolean): void {
    this._isLoading.set(loading);
  }

  // For multiple concurrent requests
  private loadingCount = 0;

  incrementLoading(): void {
    this.loadingCount++;
    this._isLoading.set(true);
  }

  decrementLoading(): void {
    this.loadingCount = Math.max(0, this.loadingCount - 1);
    if (this.loadingCount === 0) {
      this._isLoading.set(false);
    }
  }
}