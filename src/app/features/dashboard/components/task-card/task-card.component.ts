/**
 * Task Card Component
 * Dumb component - displays a single task card with inline status change and delete
 */

import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task, TaskStatus } from '../../../../core/models/task.model';
import {
  PRIORITY,
  PRIORITY_LABELS,
  TASK_STATUS,
  COLUMN_TITLES,
} from '../../../../core/constants';

@Component({
  selector: 'app-task-card',
  imports: [CommonModule],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() clicked = new EventEmitter<void>();
  @Output() statusChanged = new EventEmitter<TaskStatus>();
  @Output() deleteClicked = new EventEmitter<void>();

  readonly PRIORITY = PRIORITY;
  readonly PRIORITY_LABELS = PRIORITY_LABELS;
  readonly COLUMN_TITLES = COLUMN_TITLES;
  readonly statuses: TaskStatus[] = [
    TASK_STATUS.TODO,
    TASK_STATUS.IN_PROGRESS,
    TASK_STATUS.DONE,
  ];

  onClick(): void {
    this.clicked.emit();
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as TaskStatus;
    this.statusChanged.emit(value);
  }

  onDelete(): void {
    this.deleteClicked.emit();
  }

  /** Colored accent bar on the right edge, by priority */
  getAccentClass(): string {
    switch (this.task.priority) {
      case PRIORITY.HIGH:
        return 'border-r-4 border-red-500';
      case PRIORITY.MEDIUM:
        return 'border-r-4 border-orange-400';
      case PRIORITY.LOW:
        return 'border-r-4 border-emerald-400';
      default:
        return 'border-r-4 border-gray-300';
    }
  }

  /** Small colored dot next to the priority label */
  getPriorityDotClass(): string {
    switch (this.task.priority) {
      case PRIORITY.HIGH:
        return 'bg-red-500';
      case PRIORITY.MEDIUM:
        return 'bg-orange-400';
      case PRIORITY.LOW:
        return 'bg-emerald-500';
      default:
        return 'bg-gray-400';
    }
  }

  /** Text color for the priority label */
  getPriorityTextClass(): string {
    switch (this.task.priority) {
      case PRIORITY.HIGH:
        return 'text-red-600';
      case PRIORITY.MEDIUM:
        return 'text-orange-600';
      case PRIORITY.LOW:
        return 'text-emerald-600';
      default:
        return 'text-gray-600';
    }
  }
}
