/**
 * Authentication Service
 * Handles user authentication using token-based flow
 */

import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, tap, throwError, Observable } from 'rxjs';
import { User, LoginCredentials } from '../models/user.model';
import { STORAGE_KEYS } from '../constants';
import { AuthRepository } from '../repositories/auth.repository';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly authRepo = inject(AuthRepository);
  private readonly router = inject(Router);

  // Signal-based state
  private readonly currentUserSignal = signal<User | null>(null);
  private readonly loadingSignal = signal<boolean>(false);
  private readonly errorSignal = signal<string | null>(null);

  // Public computed signals
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  constructor() {
    this.loadUserFromStorage();
  }

  /**
   * Login user with credentials
   */
  login(credentials: LoginCredentials): Observable<User> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.authRepo.login(credentials.email, credentials.password).pipe(
      tap((user) => {
        this.setAuthenticatedUser(user);
        this.loadingSignal.set(false);
      }),
      catchError((error: HttpErrorResponse) => {
        this.loadingSignal.set(false);
        this.errorSignal.set(this.getErrorMessage(error));
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout user and clear session
   */
  logout(): void {
    this.currentUserSignal.set(null);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  /**
   * Get current auth token
   */
  getToken(): string | null {
    return sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  /**
   * Get current user ID
   */
  getUserId(): number | null {
    return this.currentUserSignal()?.id ?? null;
  }

  /**
   * Set authenticated user and persist to storage
   */
  private setAuthenticatedUser(user: User): void {
    this.currentUserSignal.set(user);
    sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, user.token);
    sessionStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  }

  /**
   * Load user from sessionStorage on init
   */
  private loadUserFromStorage(): void {
    const userJson = sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (userJson) {
      try {
        const user: User = JSON.parse(userJson);
        this.currentUserSignal.set(user);
      } catch (error) {
        sessionStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      }
    }
  }

  /**
   * Extract user-friendly error message
   */
  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.error instanceof ErrorEvent) {
      return `Network error: ${error.error.message}`;
    }
    
    if (error.status === 0) {
      return 'Unable to connect to server';
    }

    return error.message || 'An unexpected error occurred';
  }
}
