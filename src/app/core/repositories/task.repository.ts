/**
 * Task Repository
 * Handles all HTTP operations for tasks
 * Pure data access layer - no business logic or state management
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task, CreateTaskDto, UpdateTaskDto } from '../models/task.model';
import { API_ENDPOINTS } from '../constants';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TaskRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}${API_ENDPOINTS.tasks}`;

  /**
   * Fetch all tasks for a specific user
   */
  getAll(userId: number): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl, {
      params: { userId: userId.toString() },
    });
  }

  /**
   * Fetch a single task by ID
   */
  getById(taskId: number): Observable<Task> {
    return this.http.get<Task>(`${this.baseUrl}/${taskId}`);
  }

  /**
   * Create a new task
   */
  create(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, dto);
  }

  /**
   * Update an existing task
   */
  update(taskId: number, dto: UpdateTaskDto): Observable<Task> {
    return this.http.patch<Task>(`${this.baseUrl}/${taskId}`, dto);
  }

  /**
   * Delete a task
   */
  delete(taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${taskId}`);
  }
}
