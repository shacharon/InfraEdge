/**
 * Task Form Modal Component
 * Smart component - handles task creation and editing
 */

import { Component, Input, Output, EventEmitter, OnInit, inject, signal, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../../core/services/task.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Task, CreateTaskDto, UpdateTaskDto, TaskStatus, Priority } from '../../../../core/models/task.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  TASK_STATUS,
  PRIORITY,
  PRIORITY_LABELS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
} from '../../../../core/constants';

interface TaskForm {
  title: FormControl<string>;
  status: FormControl<TaskStatus>;
  priority: FormControl<Priority>;
}

@Component({
  selector: 'app-task-form-modal',
  imports: [CommonModule, ReactiveFormsModule, ButtonComponent, ConfirmDialogComponent],
  templateUrl: './task-form-modal.component.html',
  styleUrl: './task-form-modal.component.css',
})
export class TaskFormModalComponent implements OnInit {
  @Input() task: Task | null = null;
  @Input() defaultStatus: TaskStatus = TASK_STATUS.TODO;
  @Output() closed = new EventEmitter<void>();

  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  readonly isLoading = signal(false);
  readonly isEditMode = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly deleteMessage = computed(() => 
    `האם אתה בטוח שברצונך למחוק את המשימה "${this.task?.title}"?`
  );

  readonly TASK_STATUS = TASK_STATUS;
  readonly PRIORITY = PRIORITY;
  readonly PRIORITY_LABELS = PRIORITY_LABELS;

  readonly statuses = [TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE];
  readonly priorities = [PRIORITY.LOW, PRIORITY.MEDIUM, PRIORITY.HIGH];

  readonly taskForm = new FormGroup<TaskForm>({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    status: new FormControl<TaskStatus>(TASK_STATUS.TODO, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    priority: new FormControl<Priority>(PRIORITY.MEDIUM, {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  ngOnInit(): void {
    if (this.task) {
      this.isEditMode.set(true);
      this.taskForm.patchValue({
        title: this.task.title,
        status: this.task.status,
        priority: this.task.priority,
      });
    } else {
      this.taskForm.patchValue({ status: this.defaultStatus });
    }
  }

  get titleControl() {
    return this.taskForm.controls.title;
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);

    if (this.isEditMode() && this.task) {
      this.updateTask();
    } else {
      this.createTask();
    }
  }

  private createTask(): void {
    const userId = this.authService.getUserId();
    if (!userId) {
      this.toastService.error(ERROR_MESSAGES.GENERIC_ERROR);
      this.isLoading.set(false);
      return;
    }

    const formValue = this.taskForm.getRawValue();
    const dto: CreateTaskDto = {
      title: formValue.title,
      status: formValue.status,
      priority: formValue.priority,
      userId,
    };

    this.taskService.createTask(dto).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toastService.success(SUCCESS_MESSAGES.TASK_CREATED);
        this.close();
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error(ERROR_MESSAGES.TASK_CREATE_FAILED);
      },
    });
  }

  private updateTask(): void {
    if (!this.task) return;

    const formValue = this.taskForm.getRawValue();
    const dto: UpdateTaskDto = {
      title: formValue.title,
      status: formValue.status,
      priority: formValue.priority,
    };

    this.taskService.updateTask(this.task.id, dto).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toastService.success(SUCCESS_MESSAGES.TASK_UPDATED);
        this.close();
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error(ERROR_MESSAGES.TASK_UPDATE_FAILED);
      },
    });
  }

  onDelete(): void {
    if (!this.task) return;
    this.showDeleteConfirm.set(true);
  }

  onCancelDelete(): void {
    this.showDeleteConfirm.set(false);
  }

  onConfirmDelete(): void {
    if (!this.task) return;

    this.showDeleteConfirm.set(false);
    this.isLoading.set(true);

    this.taskService.deleteTask(this.task.id).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toastService.success(SUCCESS_MESSAGES.TASK_DELETED);
        this.close();
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error(ERROR_MESSAGES.TASK_DELETE_FAILED);
      },
    });
  }

  close(): void {
    this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.showDeleteConfirm()) {
      this.onCancelDelete();
      return;
    }

    if (!this.isLoading()) {
      this.close();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
}
