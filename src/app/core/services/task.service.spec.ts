/**
 * Unit Tests for TaskService
 * Testing Strategy: AAA Pattern (Arrange-Act-Assert)
 */

import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { TaskService } from './task.service';
import { AuthService } from './auth.service';
import { TaskRepository } from '../repositories/task.repository';
import { Task, CreateTaskDto, UpdateTaskDto } from '../models/task.model';
import { TASK_STATUS, PRIORITY } from '../constants';

describe('TaskService', () => {
  let service: TaskService;
  let taskRepo: { getAll: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };
  let getUserId: ReturnType<typeof vi.fn>;

  const mockTasks: Task[] = [
    {
      id: 1,
      title: 'Task 1',
      status: TASK_STATUS.TODO,
      priority: PRIORITY.HIGH,
      userId: 1,
    },
    {
      id: 2,
      title: 'Task 2',
      status: TASK_STATUS.IN_PROGRESS,
      priority: PRIORITY.MEDIUM,
      userId: 1,
    },
    {
      id: 3,
      title: 'Task 3',
      status: TASK_STATUS.DONE,
      priority: PRIORITY.LOW,
      userId: 1,
    },
  ];

  beforeEach(() => {
    getUserId = vi.fn().mockReturnValue(1);
    taskRepo = {
      getAll: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        TaskService,
        { provide: AuthService, useValue: { getUserId } },
        { provide: TaskRepository, useValue: taskRepo },
      ],
    });

    service = TestBed.inject(TaskService);
  });

  describe('Initial State', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with empty tasks', () => {
      expect(service.tasks()).toEqual([]);
      expect(service.isLoading()).toBe(false);
      expect(service.error()).toBeNull();
      expect(service.selectedPriority()).toBeNull();
      expect(service.searchTerm()).toBe('');
      expect(service.taskCount()).toBe(0);
    });

    it('should have empty computed task lists', () => {
      expect(service.todoTasks()).toEqual([]);
      expect(service.inProgressTasks()).toEqual([]);
      expect(service.doneTasks()).toEqual([]);
    });
  });

  describe('loadTasks()', () => {
    it('should load tasks successfully', async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));

      const tasks = await firstValueFrom(service.loadTasks());

      expect(taskRepo.getAll).toHaveBeenCalledWith(1);
      expect(tasks.length).toBe(3);
      expect(service.tasks().length).toBe(3);
      expect(service.isLoading()).toBe(false);
      expect(service.taskCount()).toBe(3);
    });

    it('should set loading state during load', async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));

      service.loadTasks().subscribe();
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(service.isLoading()).toBe(false);
    });

    it('should handle errors when loading tasks', async () => {
      taskRepo.getAll.mockReturnValue(throwError(() => new Error('Network error')));

      await expect(firstValueFrom(service.loadTasks())).rejects.toBeTruthy();
      expect(service.error()).toBeTruthy();
      expect(service.isLoading()).toBe(false);
    });

    it('should return error when user is not authenticated', async () => {
      getUserId.mockReturnValue(null);

      await expect(firstValueFrom(service.loadTasks())).rejects.toThrow(
        'User not authenticated'
      );
    });
  });

  describe('createTask()', () => {
    const newTaskDto: CreateTaskDto = {
      title: 'New Task',
      status: TASK_STATUS.TODO,
      priority: PRIORITY.HIGH,
      userId: 1,
    };

    const createdTask: Task = {
      id: 4,
      ...newTaskDto,
    };

    it('should create a new task successfully', async () => {
      taskRepo.create.mockReturnValue(of(createdTask));

      const task = await firstValueFrom(service.createTask(newTaskDto));

      expect(taskRepo.create).toHaveBeenCalledWith(newTaskDto);
      expect(task.id).toBe(4);
      expect(task.title).toBe('New Task');
      expect(service.tasks().length).toBe(1);
      expect(service.tasks()[0].id).toBe(4);
      expect(service.isLoading()).toBe(false);
    });

    it('should handle errors when creating task', async () => {
      taskRepo.create.mockReturnValue(throwError(() => new Error('Network error')));

      await expect(firstValueFrom(service.createTask(newTaskDto))).rejects.toBeTruthy();
      expect(service.error()).toBeTruthy();
      expect(service.isLoading()).toBe(false);
    });
  });

  describe('updateTask()', () => {
    const updateDto: UpdateTaskDto = {
      status: TASK_STATUS.DONE,
    };

    const updatedTask: Task = {
      id: 1,
      title: 'Task 1',
      status: TASK_STATUS.DONE,
      priority: PRIORITY.HIGH,
      userId: 1,
    };

    it('should update a task successfully', async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));
      await firstValueFrom(service.loadTasks());

      taskRepo.update.mockReturnValue(of(updatedTask));
      const task = await firstValueFrom(service.updateTask(1, updateDto));

      expect(taskRepo.update).toHaveBeenCalledWith(1, updateDto);
      expect(task.status).toBe(TASK_STATUS.DONE);
      const taskInState = service.tasks().find((t) => t.id === 1);
      expect(taskInState?.status).toBe(TASK_STATUS.DONE);
      expect(service.isLoading()).toBe(false);
    });

    it('should handle errors when updating task', async () => {
      taskRepo.update.mockReturnValue(throwError(() => new Error('Network error')));

      await expect(firstValueFrom(service.updateTask(1, updateDto))).rejects.toBeTruthy();
      expect(service.error()).toBeTruthy();
      expect(service.isLoading()).toBe(false);
    });
  });

  describe('deleteTask()', () => {
    it('should delete a task successfully', async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));
      await firstValueFrom(service.loadTasks());
      expect(service.tasks().length).toBe(3);

      taskRepo.delete.mockReturnValue(of(undefined));
      await firstValueFrom(service.deleteTask(1));

      expect(taskRepo.delete).toHaveBeenCalledWith(1);
      expect(service.tasks().length).toBe(2);
      expect(service.tasks().find((t) => t.id === 1)).toBeUndefined();
      expect(service.isLoading()).toBe(false);
    });

    it('should handle errors when deleting task', async () => {
      taskRepo.delete.mockReturnValue(throwError(() => new Error('Network error')));

      await expect(firstValueFrom(service.deleteTask(1))).rejects.toBeTruthy();
      expect(service.error()).toBeTruthy();
      expect(service.isLoading()).toBe(false);
    });
  });

  describe('Computed Signals - Task Filtering', () => {
    beforeEach(async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));
      await firstValueFrom(service.loadTasks());
    });

    it('should filter tasks by status (TODO)', () => {
      const todoTasks = service.todoTasks();
      expect(todoTasks.length).toBe(1);
      expect(todoTasks[0].status).toBe(TASK_STATUS.TODO);
      expect(todoTasks[0].id).toBe(1);
    });

    it('should filter tasks by status (IN_PROGRESS)', () => {
      const inProgressTasks = service.inProgressTasks();
      expect(inProgressTasks.length).toBe(1);
      expect(inProgressTasks[0].status).toBe(TASK_STATUS.IN_PROGRESS);
      expect(inProgressTasks[0].id).toBe(2);
    });

    it('should filter tasks by status (DONE)', () => {
      const doneTasks = service.doneTasks();
      expect(doneTasks.length).toBe(1);
      expect(doneTasks[0].status).toBe(TASK_STATUS.DONE);
      expect(doneTasks[0].id).toBe(3);
    });
  });

  describe('Priority Filtering', () => {
    beforeEach(async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));
      await firstValueFrom(service.loadTasks());
    });

    it('should filter tasks by priority (HIGH)', () => {
      service.setPriorityFilter(PRIORITY.HIGH);

      expect(service.selectedPriority()).toBe(PRIORITY.HIGH);
      expect(service.todoTasks().length).toBe(1);
      expect(service.todoTasks()[0].priority).toBe(PRIORITY.HIGH);
      expect(service.inProgressTasks().length).toBe(0);
      expect(service.doneTasks().length).toBe(0);
    });

    it('should filter tasks by priority (MEDIUM)', () => {
      service.setPriorityFilter(PRIORITY.MEDIUM);

      expect(service.todoTasks().length).toBe(0);
      expect(service.inProgressTasks().length).toBe(1);
      expect(service.inProgressTasks()[0].priority).toBe(PRIORITY.MEDIUM);
      expect(service.doneTasks().length).toBe(0);
    });

    it('should clear priority filter', () => {
      service.setPriorityFilter(PRIORITY.HIGH);
      expect(service.selectedPriority()).toBe(PRIORITY.HIGH);

      service.clearFilters();

      expect(service.selectedPriority()).toBeNull();
      expect(service.todoTasks().length).toBe(1);
      expect(service.inProgressTasks().length).toBe(1);
      expect(service.doneTasks().length).toBe(1);
    });
  });

  describe('Search Filtering', () => {
    beforeEach(async () => {
      taskRepo.getAll.mockReturnValue(of(mockTasks));
      await firstValueFrom(service.loadTasks());
    });

    it('should filter tasks by search term in title', () => {
      service.setSearchTerm('Task 2');

      expect(service.searchTerm()).toBe('Task 2');
      expect(service.todoTasks().length).toBe(0);
      expect(service.inProgressTasks().length).toBe(1);
      expect(service.inProgressTasks()[0].title).toBe('Task 2');
      expect(service.doneTasks().length).toBe(0);
    });

    it('should combine search and priority filters', () => {
      service.setPriorityFilter(PRIORITY.HIGH);
      service.setSearchTerm('Task 1');

      expect(service.todoTasks().length).toBe(1);
      expect(service.todoTasks()[0].title).toBe('Task 1');
    });

    it('should return empty lists when search has no matches', () => {
      service.setSearchTerm('nonexistent');

      expect(service.todoTasks().length).toBe(0);
      expect(service.inProgressTasks().length).toBe(0);
      expect(service.doneTasks().length).toBe(0);
    });
  });
});
