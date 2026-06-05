/**
 * Kanban Column Component
 * Dumb component - displays tasks in a column
 */

import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task, TaskStatus } from '../../../../core/models/task.model';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TASK_STATUS } from '../../../../core/constants';

export interface TaskStatusChange {
  task: Task;
  status: TaskStatus;
}

@Component({
  selector: 'app-kanban-column',
  imports: [CommonModule, TaskCardComponent],
  templateUrl: './kanban-column.component.html',
  styleUrl: './kanban-column.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KanbanColumnComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) tasks!: Task[];
  @Input({ required: true }) status!: TaskStatus;

  @Output() taskClicked = new EventEmitter<Task>();
  @Output() addClicked = new EventEmitter<TaskStatus>();
  @Output() taskStatusChanged = new EventEmitter<TaskStatusChange>();
  @Output() taskDeleteClicked = new EventEmitter<Task>();

  onTaskClick(task: Task): void {
    this.taskClicked.emit(task);
  }

  onAddClick(): void {
    this.addClicked.emit(this.status);
  }

  onStatusChange(task: Task, status: TaskStatus): void {
    this.taskStatusChanged.emit({ task, status });
  }

  onDelete(task: Task): void {
    this.taskDeleteClicked.emit(task);
  }

  /** Colored status dot in the column header */
  getStatusDotClass(): string {
    switch (this.status) {
      case TASK_STATUS.TODO:
        return 'bg-slate-400';
      case TASK_STATUS.IN_PROGRESS:
        return 'bg-amber-500';
      case TASK_STATUS.DONE:
        return 'bg-emerald-500';
      default:
        return 'bg-gray-400';
    }
  }
}
