/**
 * Toast Component
 * Displays toast notifications from ToastService
 * Dumb component - receives data via service, no business logic
 */

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';
import { TOAST_TYPE, ToastType } from '../../../core/constants';

@Component({
  selector: 'app-toast',
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css',
})
export class ToastComponent {
  private readonly toastService = inject(ToastService);

  readonly toasts = this.toastService.toasts;
  readonly TOAST_TYPE = TOAST_TYPE;

  remove(id: number): void {
    this.toastService.remove(id);
  }

  getToastClasses(type: ToastType): string {
    switch (type) {
      case TOAST_TYPE.SUCCESS:
        return 'bg-green-50 text-green-800 border-green-300';
      case TOAST_TYPE.ERROR:
        return 'bg-red-50 text-red-800 border-red-300';
      case TOAST_TYPE.WARNING:
        return 'bg-yellow-50 text-yellow-800 border-yellow-300';
      case TOAST_TYPE.INFO:
        return 'bg-blue-50 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-50 text-gray-800 border-gray-300';
    }
  }
}
