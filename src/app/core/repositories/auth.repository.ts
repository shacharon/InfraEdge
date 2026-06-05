/**
 * Auth Repository
 * Handles all HTTP operations for authentication
 * Pure data access layer - no business logic or state management
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User, LoginResponse } from '../models/user.model';
import { API_ENDPOINTS } from '../constants';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}${API_ENDPOINTS.users}`;

  /**
   * Authenticate user with email and password
   * Returns User if credentials are valid, throws error otherwise
   */
  login(email: string, password: string): Observable<User> {
    return this.http
      .get<LoginResponse[]>(this.baseUrl, {
        params: { email, password },
      })
      .pipe(
        map((users) => {
          if (users.length === 0) {
            throw new Error('Invalid credentials');
          }

          const loginResponse = users[0];
          return {
            id: loginResponse.id,
            name: loginResponse.name,
            email: loginResponse.email,
            token: loginResponse.token,
          };
        })
      );
  }
}
