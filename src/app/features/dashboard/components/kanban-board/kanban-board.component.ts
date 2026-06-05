/**
 * Kanban Board Component
 * Smart component - manages task board with three columns.
 * Inline status changes and deletes are handled here; create/edit are
 * bubbled up to the dashboard which owns the task modal.
 */

import { Component, inject, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../../../core/services/task.service';
import { ToastService } from '../../../../core/services/toast.service';
import { KanbanColumnComponent, TaskStatusChange } from '../kanban-column/kanban-column.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Task, TaskStatus } from '../../../../core/models/task.model';
import {
  TASK_STATUS,
  COLUMN_TITLES,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
} from '../../../../core/constants';

@Component({
  selector: 'app-kanban-board',
  imports: [CommonModule, KanbanColumnComponent, ConfirmDialogComponent],
  templateUrl: './kanban-board.component.html',
  styleUrl: './kanban-board.component.css',
})
export class KanbanBoardComponent {
  private readonly taskService = inject(TaskService);
  private readonly toastService = inject(ToastService);

  readonly todoTasks = this.taskService.todoTasks;
  readonly inProgressTasks = this.taskService.inProgressTasks;
  readonly doneTasks = this.taskService.doneTasks;

  readonly TASK_STATUS = TASK_STATUS;
  readonly COLUMN_TITLES = COLUMN_TITLES;

  // Task pending deletion (drives the confirm dialog)
  readonly taskToDelete = signal<Task | null>(null);
  readonly deleteMessage = computed(() => {
    const task = this.taskToDelete();
    return task
      ? `האם אתה בטוח שברצונך למחוק את המשימה "${task.title}"?`
      : '';
  });

  @Output() editTask = new EventEmitter<Task>();
  @Output() addTask = new EventEmitter<TaskStatus>();

  onEdit(task: Task): void {
    this.editTask.emit(task);
  }

  onAdd(status: TaskStatus): void {
    this.addTask.emit(status);
  }

  onStatusChange({ task, status }: TaskStatusChange): void {
    if (task.status === status) {
      return;
    }

    this.taskService.updateTask(task.id, { status }).subscribe({
      next: () => this.toastService.success(SUCCESS_MESSAGES.TASK_UPDATED),
      error: () => this.toastService.error(ERROR_MESSAGES.TASK_UPDATE_FAILED),
    });
  }

  onDelete(task: Task): void {
    this.taskToDelete.set(task);
  }

  cancelDelete(): void {
    this.taskToDelete.set(null);
  }

  confirmDelete(): void {
    const task = this.taskToDelete();
    if (!task) {
      return;
    }

    this.taskService.deleteTask(task.id).subscribe({
      next: () => this.toastService.success(SUCCESS_MESSAGES.TASK_DELETED),
      error: () => this.toastService.error(ERROR_MESSAGES.TASK_DELETE_FAILED),
    });

    this.taskToDelete.set(null);
  }
}
