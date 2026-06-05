/**
 * Task Domain Models
 */

import { TASK_STATUS, PRIORITY } from '../constants';

export type TaskStatus = typeof TASK_STATUS[keyof typeof TASK_STATUS];
export type Priority = typeof PRIORITY[keyof typeof PRIORITY];

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: Priority;
  userId: number;
}

export interface CreateTaskDto {
  title: string;
  status: TaskStatus;
  priority: Priority;
  userId: number;
}

export interface UpdateTaskDto {
  title?: string;
  status?: TaskStatus;
  priority?: Priority;
}
