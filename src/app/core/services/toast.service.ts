/**
 * Toast Service
 * Manages toast notifications for user feedback
 */

import { Injectable, signal } from '@angular/core';
import { TOAST_TYPE, TOAST_DURATION, ToastType } from '../constants';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly toastsSignal = signal<Toast[]>([]);
  private toastIdCounter = 0;

  // Public readonly signal
  readonly toasts = this.toastsSignal.asReadonly();

  /**
   * Show a success toast
   */
  success(message: string): void {
    this.show(message, TOAST_TYPE.SUCCESS);
  }

  /**
   * Show an error toast
   */
  error(message: string): void {
    this.show(message, TOAST_TYPE.ERROR);
  }

  /**
   * Show an info toast
   */
  info(message: string): void {
    this.show(message, TOAST_TYPE.INFO);
  }

  /**
   * Show a warning toast
   */
  warning(message: string): void {
    this.show(message, TOAST_TYPE.WARNING);
  }

  /**
   * Show a toast with custom type
   */
  show(message: string, type: ToastType): void {
    const toast: Toast = {
      id: ++this.toastIdCounter,
      message,
      type,
    };

    this.toastsSignal.update(toasts => [...toasts, toast]);

    // Auto-remove after duration
    setTimeout(() => {
      this.remove(toast.id);
    }, TOAST_DURATION);
  }

  /**
   * Remove a specific toast by ID
   */
  remove(id: number): void {
    this.toastsSignal.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  /**
   * Clear all toasts
   */
  clear(): void {
    this.toastsSignal.set([]);
  }
}
