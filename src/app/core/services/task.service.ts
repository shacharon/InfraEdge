/**
 * Task Service
 * Handles all task-related CRUD operations
 */

import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, tap, throwError, Observable } from 'rxjs';
import { Task, CreateTaskDto, UpdateTaskDto, Priority } from '../models/task.model';
import { TASK_STATUS } from '../constants';
import { AuthService } from './auth.service';
import { TaskRepository } from '../repositories/task.repository';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly taskRepo = inject(TaskRepository);
  private readonly authService = inject(AuthService);

  // Signal-based state
  private readonly tasksSignal = signal<Task[]>([]);
  private readonly loadingSignal = signal<boolean>(false);
  private readonly errorSignal = signal<string | null>(null);
  private readonly selectedPrioritySignal = signal<Priority | null>(null);
  private readonly searchTermSignal = signal<string>('');

  // Public computed signals
  readonly tasks = this.tasksSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly selectedPriority = this.selectedPrioritySignal.asReadonly();
  readonly searchTerm = this.searchTermSignal.asReadonly();
  readonly taskCount = computed(() => this.tasksSignal().length);

  // Filtered tasks by status and priority
  readonly todoTasks = computed(() => 
    this.filterTasks(TASK_STATUS.TODO)
  );
  
  readonly inProgressTasks = computed(() => 
    this.filterTasks(TASK_STATUS.IN_PROGRESS)
  );
  
  readonly doneTasks = computed(() => 
    this.filterTasks(TASK_STATUS.DONE)
  );

  /**
   * Load all tasks for current user
   */
  loadTasks(): Observable<Task[]> {
    const userId = this.authService.getUserId();
    if (!userId) {
      return throwError(() => new Error('User not authenticated'));
    }

    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.taskRepo.getAll(userId).pipe(
      tap((tasks) => {
        this.tasksSignal.set(tasks);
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
   * Create a new task
   */
  createTask(dto: CreateTaskDto): Observable<Task> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.taskRepo.create(dto).pipe(
      tap((newTask) => {
        this.tasksSignal.update(tasks => [...tasks, newTask]);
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
   * Update an existing task
   */
  updateTask(taskId: number, dto: UpdateTaskDto): Observable<Task> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.taskRepo.update(taskId, dto).pipe(
      tap((updatedTask) => {
        this.tasksSignal.update(tasks =>
          tasks.map(task => task.id === taskId ? updatedTask : task)
        );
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
   * Delete a task
   */
  deleteTask(taskId: number): Observable<void> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.taskRepo.delete(taskId).pipe(
      tap(() => {
        this.tasksSignal.update(tasks => tasks.filter(task => task.id !== taskId));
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
   * Set priority filter
   */
  setPriorityFilter(priority: Priority | null): void {
    this.selectedPrioritySignal.set(priority);
  }

  /**
   * Set free-text search term (matches task title)
   */
  setSearchTerm(term: string): void {
    this.searchTermSignal.set(term);
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.selectedPrioritySignal.set(null);
  }

  /**
   * Filter tasks by status, selected priority, and search term
   */
  private filterTasks(status: string): Task[] {
    const allTasks = this.tasksSignal();
    const priority = this.selectedPrioritySignal();
    const search = this.searchTermSignal().trim().toLowerCase();

    let filtered = allTasks.filter(task => task.status === status);

    if (priority) {
      filtered = filtered.filter(task => task.priority === priority);
    }

    if (search) {
      filtered = filtered.filter(task => task.title.toLowerCase().includes(search));
    }

    return filtered;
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
