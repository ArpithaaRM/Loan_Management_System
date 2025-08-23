import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../services/loading.service';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loadingService.isLoading()) {
      <div class="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
        <div class="bg-white rounded-xl p-6 shadow-xl">
          <div class="flex items-center space-x-3">
            <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span class="text-slate-700">Processing...</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      position: relative;
      z-index: 9999;
    }
  `]
})
export class LoadingComponent {
  
  constructor(protected loadingService: LoadingService) {}
}