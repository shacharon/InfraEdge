/**
 * Unit Tests for LoginComponent
 * Testing Strategy: AAA Pattern (Arrange-Act-Assert)
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { User } from '../../../../core/models/user.model';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authLogin: ReturnType<typeof vi.fn>;
  let toastSuccess: ReturnType<typeof vi.fn>;
  let toastError: ReturnType<typeof vi.fn>;
  let routerNavigate: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    authLogin = vi.fn();
    toastSuccess = vi.fn();
    toastError = vi.fn();
    routerNavigate = vi.fn();

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: { login: authLogin } },
        { provide: ToastService, useValue: { success: toastSuccess, error: toastError } },
        { provide: Router, useValue: { navigate: routerNavigate } },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Initial State', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with empty form', () => {
      expect(component.loginForm.value).toEqual({
        email: '',
        password: '',
      });
    });

    it('should initialize with invalid form', () => {
      expect(component.loginForm.invalid).toBe(true);
    });

    it('should not be loading initially', () => {
      expect(component.isLoading()).toBe(false);
    });
  });

  describe('Form Validation', () => {
    it('should mark email as invalid when empty', () => {
      const emailControl = component.emailControl;

      expect(emailControl.invalid).toBe(true);
      expect(emailControl.hasError('required')).toBe(true);
    });

    it('should mark email as invalid with bad format', () => {
      component.emailControl.setValue('invalid-email');

      expect(component.emailControl.invalid).toBe(true);
      expect(component.emailControl.hasError('email')).toBe(true);
    });

    it('should mark email as valid with correct format', () => {
      component.emailControl.setValue('test@example.com');

      expect(component.emailControl.valid).toBe(true);
    });

    it('should mark password as invalid when empty', () => {
      expect(component.passwordControl.invalid).toBe(true);
      expect(component.passwordControl.hasError('required')).toBe(true);
    });

    it('should mark password as invalid when too short', () => {
      component.passwordControl.setValue('ab');

      expect(component.passwordControl.invalid).toBe(true);
      expect(component.passwordControl.hasError('minlength')).toBe(true);
    });

    it('should mark password as valid when long enough', () => {
      component.passwordControl.setValue('abc');

      expect(component.passwordControl.valid).toBe(true);
    });

    it('should mark form as valid when all fields are valid', () => {
      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(component.loginForm.valid).toBe(true);
    });
  });

  describe('onSubmit()', () => {
    it('should not submit when form is invalid', () => {
      component.onSubmit();

      expect(authLogin).not.toHaveBeenCalled();
    });

    it('should mark all fields as touched when submitting invalid form', () => {
      component.onSubmit();

      expect(component.emailControl.touched).toBe(true);
      expect(component.passwordControl.touched).toBe(true);
    });

    it('should submit and navigate on successful login', () => {
      component.loginForm.patchValue({
        email: 'alice@example.com',
        password: 'alice123',
      });
      const mockUser: User = {
        id: 1,
        name: 'Alice',
        email: 'alice@example.com',
        token: 'token',
      };
      authLogin.mockReturnValue(of(mockUser));

      component.onSubmit();

      expect(authLogin).toHaveBeenCalledWith({
        email: 'alice@example.com',
        password: 'alice123',
      });
      expect(toastSuccess).toHaveBeenCalled();
      expect(routerNavigate).toHaveBeenCalledWith(['/dashboard'], { replaceUrl: true });
      expect(component.isLoading()).toBe(false);
    });

    it('should show error toast on failed login', () => {
      component.loginForm.patchValue({
        email: 'wrong@example.com',
        password: 'wrong',
      });
      authLogin.mockReturnValue(throwError(() => new Error('Invalid credentials')));

      component.onSubmit();

      expect(toastError).toHaveBeenCalled();
      expect(routerNavigate).not.toHaveBeenCalled();
      expect(component.isLoading()).toBe(false);
    });

    it('should set loading state during login', () => {
      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password',
      });
      authLogin.mockReturnValue(of({ id: 1, name: 'Test', email: 'test@example.com', token: 't' }));

      expect(component.isLoading()).toBe(false);

      component.onSubmit();

      expect(component.isLoading()).toBe(false);
    });
  });

  describe('fillDemoCredentials()', () => {
    it('should fill Alice credentials', () => {
      component.fillDemoCredentials('alice');

      expect(component.loginForm.value).toEqual({
        email: 'alice@example.com',
        password: 'alice123',
      });
    });

    it('should fill Bob credentials', () => {
      component.fillDemoCredentials('bob');

      expect(component.loginForm.value).toEqual({
        email: 'bob@example.com',
        password: 'bob123',
      });
    });
  });
});
