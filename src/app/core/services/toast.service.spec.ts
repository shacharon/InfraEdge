/**
 * Unit Tests for ToastService
 * Testing Strategy: AAA Pattern (Arrange-Act-Assert)
 */

import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ToastService } from './toast.service';
import { TOAST_TYPE, TOAST_DURATION } from '../constants';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();

    TestBed.configureTestingModule({
      providers: [ToastService],
    });

    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Initial State', () => {
    it('should be created', () => {
      // Assert: Service is created
      expect(service).toBeTruthy();
    });

    it('should initialize with empty toasts', () => {
      // Assert: Initial state is empty
      expect(service.toasts()).toEqual([]);
    });
  });

  describe('show()', () => {
    it('should add a toast with correct properties', () => {
      // Act: Show toast
      service.show('Test message', TOAST_TYPE.INFO);

      // Assert: Toast is added
      const toasts = service.toasts();
      expect(toasts.length).toBe(1);
      expect(toasts[0].message).toBe('Test message');
      expect(toasts[0].type).toBe(TOAST_TYPE.INFO);
      expect(toasts[0].id).toBeDefined();
    });

    it('should assign unique IDs to multiple toasts', () => {
      // Act: Show multiple toasts
      service.show('Toast 1', TOAST_TYPE.INFO);
      service.show('Toast 2', TOAST_TYPE.SUCCESS);
      service.show('Toast 3', TOAST_TYPE.ERROR);

      // Assert: Each toast has unique ID
      const toasts = service.toasts();
      expect(toasts.length).toBe(3);
      expect(toasts[0].id).not.toBe(toasts[1].id);
      expect(toasts[1].id).not.toBe(toasts[2].id);
      expect(toasts[0].id).not.toBe(toasts[2].id);
    });

    it('should auto-remove toast after duration', () => {
      service.show('Auto-remove test', TOAST_TYPE.INFO);
      expect(service.toasts().length).toBe(1);

      vi.advanceTimersByTime(TOAST_DURATION);

      expect(service.toasts().length).toBe(0);
    });
  });

  describe('success()', () => {
    it('should show success toast', () => {
      // Act: Show success toast
      service.success('Success message');

      // Assert: Toast is added with success type
      const toasts = service.toasts();
      expect(toasts.length).toBe(1);
      expect(toasts[0].message).toBe('Success message');
      expect(toasts[0].type).toBe(TOAST_TYPE.SUCCESS);
    });
  });

  describe('error()', () => {
    it('should show error toast', () => {
      // Act: Show error toast
      service.error('Error message');

      // Assert: Toast is added with error type
      const toasts = service.toasts();
      expect(toasts.length).toBe(1);
      expect(toasts[0].message).toBe('Error message');
      expect(toasts[0].type).toBe(TOAST_TYPE.ERROR);
    });
  });

  describe('info()', () => {
    it('should show info toast', () => {
      // Act: Show info toast
      service.info('Info message');

      // Assert: Toast is added with info type
      const toasts = service.toasts();
      expect(toasts.length).toBe(1);
      expect(toasts[0].message).toBe('Info message');
      expect(toasts[0].type).toBe(TOAST_TYPE.INFO);
    });
  });

  describe('warning()', () => {
    it('should show warning toast', () => {
      // Act: Show warning toast
      service.warning('Warning message');

      // Assert: Toast is added with warning type
      const toasts = service.toasts();
      expect(toasts.length).toBe(1);
      expect(toasts[0].message).toBe('Warning message');
      expect(toasts[0].type).toBe(TOAST_TYPE.WARNING);
    });
  });

  describe('remove()', () => {
    it('should remove specific toast by ID', () => {
      // Arrange: Add multiple toasts
      service.show('Toast 1', TOAST_TYPE.INFO);
      service.show('Toast 2', TOAST_TYPE.SUCCESS);
      service.show('Toast 3', TOAST_TYPE.ERROR);
      const toasts = service.toasts();
      expect(toasts.length).toBe(3);
      const secondToastId = toasts[1].id;

      // Act: Remove second toast
      service.remove(secondToastId);

      // Assert: Second toast is removed, others remain
      const remainingToasts = service.toasts();
      expect(remainingToasts.length).toBe(2);
      expect(remainingToasts.find((t) => t.id === secondToastId)).toBeUndefined();
      expect(remainingToasts[0].message).toBe('Toast 1');
      expect(remainingToasts[1].message).toBe('Toast 3');
    });

    it('should handle removing non-existent toast gracefully', () => {
      // Arrange: Add one toast
      service.show('Toast 1', TOAST_TYPE.INFO);
      expect(service.toasts().length).toBe(1);

      // Act: Try to remove non-existent ID
      service.remove(999);

      // Assert: Original toast remains
      expect(service.toasts().length).toBe(1);
    });
  });

  describe('clear()', () => {
    it('should clear all toasts', () => {
      // Arrange: Add multiple toasts
      service.show('Toast 1', TOAST_TYPE.INFO);
      service.show('Toast 2', TOAST_TYPE.SUCCESS);
      service.show('Toast 3', TOAST_TYPE.ERROR);
      expect(service.toasts().length).toBe(3);

      // Act: Clear all
      service.clear();

      // Assert: All toasts are removed
      expect(service.toasts()).toEqual([]);
    });

    it('should handle clearing empty toasts list', () => {
      // Arrange: No toasts
      expect(service.toasts().length).toBe(0);

      // Act: Clear
      service.clear();

      // Assert: Still empty
      expect(service.toasts()).toEqual([]);
    });
  });

  describe('Multiple Toasts Management', () => {
    it('should handle multiple toasts with different types', () => {
      // Act: Add various toast types
      service.success('Success!');
      service.error('Error!');
      service.info('Info!');
      service.warning('Warning!');

      // Assert: All toasts are present
      const toasts = service.toasts();
      expect(toasts.length).toBe(4);
      expect(toasts[0].type).toBe(TOAST_TYPE.SUCCESS);
      expect(toasts[1].type).toBe(TOAST_TYPE.ERROR);
      expect(toasts[2].type).toBe(TOAST_TYPE.INFO);
      expect(toasts[3].type).toBe(TOAST_TYPE.WARNING);
    });

    it('should auto-remove multiple toasts independently', () => {
      service.show('Toast 1', TOAST_TYPE.INFO);
      vi.advanceTimersByTime(1000);
      service.show('Toast 2', TOAST_TYPE.SUCCESS);
      vi.advanceTimersByTime(1000);
      service.show('Toast 3', TOAST_TYPE.ERROR);

      expect(service.toasts().length).toBe(3);

      vi.advanceTimersByTime(TOAST_DURATION - 2000);
      expect(service.toasts().length).toBe(2);

      vi.advanceTimersByTime(1000);
      expect(service.toasts().length).toBe(1);

      vi.advanceTimersByTime(1000);
      expect(service.toasts().length).toBe(0);
    });
  });
});
