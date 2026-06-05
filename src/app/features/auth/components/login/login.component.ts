/**
 * Login Component
 * Smart component - handles authentication logic
 */

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../../../../core/constants';

interface LoginForm {
  email: FormControl<string>;
  password: FormControl<string>;
}

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly isLoading = signal(false);

  readonly loginForm = new FormGroup<LoginForm>({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
  });

  get emailControl() {
    return this.loginForm.controls.email;
  }

  get passwordControl() {
    return this.loginForm.controls.password;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const credentials = this.loginForm.getRawValue();

    this.authService.login(credentials).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toastService.success(SUCCESS_MESSAGES.LOGIN_SUCCESS);
        this.router.navigate(['/dashboard'], { replaceUrl: true });
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error(ERROR_MESSAGES.LOGIN_FAILED);
      },
    });
  }

  // Helper method for demo purposes
  fillDemoCredentials(userType: 'alice' | 'bob'): void {
    if (userType === 'alice') {
      this.loginForm.patchValue({
        email: 'alice@example.com',
        password: 'alice123',
      });
    } else {
      this.loginForm.patchValue({
        email: 'bob@example.com',
        password: 'bob123',
      });
    }
  }
}
