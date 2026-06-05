/**
 * Dashboard Component
 * Smart component - main container for the task management interface.
 * Owns the task create/edit modal and the board toolbar (search + filter).
 */

import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { TaskService } from '../../../../core/services/task.service';
import { ToastService } from '../../../../core/services/toast.service';
import { KanbanBoardComponent } from '../kanban-board/kanban-board.component';
import { TaskFilterComponent } from '../task-filter/task-filter.component';
import { TaskFormModalComponent } from '../task-form-modal/task-form-modal.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { Task, TaskStatus } from '../../../../core/models/task.model';
import { ERROR_MESSAGES, BOARD_LABELS, TASK_STATUS } from '../../../../core/constants';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    KanbanBoardComponent,
    TaskFilterComponent,
    TaskFormModalComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly taskService = inject(TaskService);
  private readonly toastService = inject(ToastService);

  readonly currentUser = this.authService.currentUser;
  readonly isLoading = this.taskService.isLoading;
  readonly taskCount = this.taskService.taskCount;
  readonly BOARD_LABELS = BOARD_LABELS;

  readonly userInitials = computed(() => {
    const name = this.currentUser()?.name ?? '';
    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  });

  // Task modal state
  readonly isModalOpen = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly modalStatus = signal<TaskStatus>(TASK_STATUS.TODO);

  ngOnInit(): void {
    this.loadTasks();
  }

  private loadTasks(): void {
    this.taskService.loadTasks().subscribe({
      error: () => {
        this.toastService.error(ERROR_MESSAGES.NETWORK_ERROR);
      },
    });
  }

  openCreate(status: TaskStatus = TASK_STATUS.TODO): void {
    this.editingTask.set(null);
    this.modalStatus.set(status);
    this.isModalOpen.set(true);
  }

  openEdit(task: Task): void {
    this.editingTask.set(task);
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.editingTask.set(null);
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.taskService.setSearchTerm(value);
  }

  onLogout(): void {
    this.authService.logout();
  }
}
