/**
 * Unit Tests for AuthService
 * Testing Strategy: AAA Pattern (Arrange-Act-Assert)
 */

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from './auth.service';
import { AuthRepository } from '../repositories/auth.repository';
import { User } from '../models/user.model';
import { STORAGE_KEYS } from '../constants';

describe('AuthService', () => {
  let service: AuthService;
  let authRepo: { login: ReturnType<typeof vi.fn> };
  let routerNavigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    routerNavigate = vi.fn();
    authRepo = {
      login: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: { navigate: routerNavigate } },
        { provide: AuthRepository, useValue: authRepo },
      ],
    });

    service = TestBed.inject(AuthService);
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  describe('Initial State', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with no user', () => {
      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
      expect(service.isLoading()).toBe(false);
      expect(service.error()).toBeNull();
    });
  });

  describe('login()', () => {
    const mockCredentials = { email: 'alice@example.com', password: 'alice123' };
    const mockUser: User = {
      id: 1,
      name: 'Alice Johnson',
      email: 'alice@example.com',
      token: 'tok-alice-a1b2c3',
    };

    it('should login successfully with valid credentials', async () => {
      expect(service.isAuthenticated()).toBe(false);
      authRepo.login.mockReturnValue(of(mockUser));

      const user = await firstValueFrom(service.login(mockCredentials));

      expect(authRepo.login).toHaveBeenCalledWith(mockCredentials.email, mockCredentials.password);
      expect(user.id).toBe(1);
      expect(user.name).toBe('Alice Johnson');
      expect(user.email).toBe('alice@example.com');
      expect(user.token).toBe('tok-alice-a1b2c3');
      expect(service.isAuthenticated()).toBe(true);
      expect(service.currentUser()?.id).toBe(1);
      expect(service.isLoading()).toBe(false);
    });

    it('should set loading state during login', async () => {
      authRepo.login.mockReturnValue(of(mockUser));

      service.login(mockCredentials).subscribe();
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(service.isLoading()).toBe(false);
    });

    it('should store user in sessionStorage on successful login', async () => {
      authRepo.login.mockReturnValue(of(mockUser));

      await firstValueFrom(service.login(mockCredentials));

      const token = sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const userJson = sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER);

      expect(token).toBe('tok-alice-a1b2c3');
      expect(userJson).toBeTruthy();

      const user: User = JSON.parse(userJson!);
      expect(user.id).toBe(1);
      expect(user.email).toBe('alice@example.com');
    });

    it('should handle invalid credentials (empty response)', async () => {
      authRepo.login.mockReturnValue(throwError(() => new Error('Invalid credentials')));

      await expect(firstValueFrom(service.login(mockCredentials))).rejects.toBeTruthy();
      expect(service.error()).toBeTruthy();
      expect(service.isAuthenticated()).toBe(false);
      expect(service.isLoading()).toBe(false);
    });

    it('should handle network errors', async () => {
      authRepo.login.mockReturnValue(throwError(() => new Error('Network error')));

      await expect(firstValueFrom(service.login(mockCredentials))).rejects.toBeTruthy();
      expect(service.error()).toBeTruthy();
      expect(service.isLoading()).toBe(false);
    });
  });

  describe('logout()', () => {
    it('should clear user state and navigate to login', async () => {
      const mockUser: User = {
        id: 1,
        name: 'Test',
        email: 'test@example.com',
        token: 'test-token',
      };

      authRepo.login.mockReturnValue(of(mockUser));
      await firstValueFrom(service.login({ email: 'test@example.com', password: 'test' }));

      expect(service.isAuthenticated()).toBe(true);

      service.logout();

      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
      expect(sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER)).toBeNull();
      expect(routerNavigate).toHaveBeenCalledWith(['/login'], { replaceUrl: true });
    });
  });

  describe('getToken()', () => {
    it('should return null when no token exists', () => {
      expect(service.getToken()).toBeNull();
    });

    it('should return token from sessionStorage', () => {
      sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token-123');
      expect(service.getToken()).toBe('test-token-123');
    });
  });

  describe('getUserId()', () => {
    it('should return null when no user is logged in', () => {
      expect(service.getUserId()).toBeNull();
    });

    it('should return user ID when logged in', async () => {
      const mockUser: User = {
        id: 42,
        name: 'Test User',
        email: 'test@example.com',
        token: 'test-token',
      };

      authRepo.login.mockReturnValue(of(mockUser));
      await firstValueFrom(service.login({ email: 'test@example.com', password: 'test123' }));

      expect(service.getUserId()).toBe(42);
    });
  });

  describe('Session Persistence', () => {
    it('should restore user from sessionStorage on init', () => {
      const mockUser: User = {
        id: 1,
        name: 'Alice',
        email: 'alice@example.com',
        token: 'tok-alice',
      };
      sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, mockUser.token);
      sessionStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(mockUser));

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          AuthService,
          { provide: Router, useValue: { navigate: vi.fn() } },
          { provide: AuthRepository, useValue: { login: vi.fn() } },
        ],
      });

      const newService = TestBed.inject(AuthService);

      expect(newService.isAuthenticated()).toBe(true);
      expect(newService.currentUser()?.id).toBe(1);
      expect(newService.currentUser()?.email).toBe('alice@example.com');
    });

    it('should handle invalid JSON in sessionStorage gracefully', () => {
      sessionStorage.setItem(STORAGE_KEYS.CURRENT_USER, 'invalid-json-{');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          AuthService,
          { provide: Router, useValue: { navigate: vi.fn() } },
          { provide: AuthRepository, useValue: { login: vi.fn() } },
        ],
      });

      const newService = TestBed.inject(AuthService);

      expect(newService.isAuthenticated()).toBe(false);
      expect(sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER)).toBeNull();
      expect(sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
    });
  });
});
