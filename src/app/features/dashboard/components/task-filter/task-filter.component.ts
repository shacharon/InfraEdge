/**
 * Task Filter Component
 * Dumb component - priority filter pills (incl. "All")
 */

import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../../../core/services/task.service';
import {
  PRIORITY,
  PRIORITY_LABELS,
  Priority,
  BOARD_LABELS,
} from '../../../../core/constants';

@Component({
  selector: 'app-task-filter',
  imports: [CommonModule],
  templateUrl: './task-filter.component.html',
  styleUrl: './task-filter.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFilterComponent {
  private readonly taskService = inject(TaskService);

  readonly selectedPriority = this.taskService.selectedPriority;
  readonly PRIORITY = PRIORITY;
  readonly PRIORITY_LABELS = PRIORITY_LABELS;
  readonly BOARD_LABELS = BOARD_LABELS;

  readonly priorities: Priority[] = [PRIORITY.HIGH, PRIORITY.MEDIUM, PRIORITY.LOW];

  selectPriority(priority: Priority): void {
    if (this.selectedPriority() === priority) {
      this.taskService.clearFilters();
    } else {
      this.taskService.setPriorityFilter(priority);
    }
  }

  selectAll(): void {
    this.taskService.clearFilters();
  }

  /** Colored dot for each priority pill */
  getDotClass(priority: Priority): string {
    switch (priority) {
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
}
