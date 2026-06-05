/**
 * Error Interceptor
 * Handles HTTP errors globally and redirects on auth failures
 */

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle unauthorized errors (401, 403)
      if (error.status === 401 || error.status === 403) {
        authService.logout();
        router.navigate(['/login']);
      }

      // Re-throw the error for services to handle
      return throwError(() => error);
    })
  );
};
