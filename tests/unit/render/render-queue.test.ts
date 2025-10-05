/**
 * RenderQueue 单元测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RenderQueue, TaskPriority } from '../../../src/services/render/render-queue';
import type { RenderTask } from '../../../src/types/render.types';
import { RenderTaskStatus } from '../../../src/types/render.types';

describe('RenderQueue', () => {
  let queue: RenderQueue;
  let mockTask: RenderTask;

  beforeEach(() => {
    queue = new RenderQueue({ maxConcurrent: 2 });
    mockTask = {
      id: 'task-1',
      config: {
        projectId: 'test',
        compositionId: 'test',
        outputPath: '/tmp/test.mp4',
        codec: 'h264',
      },
      status: RenderTaskStatus.PENDING,
      progress: null,
      result: null,
      createdAt: new Date(),
    };
  });

  describe('add', () => {
    it('should add task to queue', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      // task-1 is running, task-2 is queued
      expect(queue.getQueue()).toHaveLength(1);
      expect(queue.getQueue()[0].id).toBe('task-2');
    });

    it('should add task with priority', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'running' }); // This will start
      queue.add({ ...mockTask, id: 'low' }, TaskPriority.LOW);
      queue.add({ ...mockTask, id: 'high' }, TaskPriority.HIGH);
      queue.add({ ...mockTask, id: 'medium' }, TaskPriority.MEDIUM);

      const tasks = queue.getQueue();
      // running task is not in queue, so we have 3 tasks queued
      expect(tasks[0].id).toBe('high');
      expect(tasks[1].id).toBe('medium');
      expect(tasks[2].id).toBe('low');
    });

    it('should auto-start task if slot available', () => {
      queue.add(mockTask);
      expect(queue.getRunningTasks()).toHaveLength(1);
      expect(queue.getQueue()).toHaveLength(0);
    });

    it('should queue task if max concurrent reached', () => {
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.add({ ...mockTask, id: 'task-3' });

      expect(queue.getRunningTasks()).toHaveLength(2);
      expect(queue.getQueue()).toHaveLength(1);
    });
  });

  describe('remove', () => {
    it('should remove task from queue', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      expect(queue.remove('task-2')).toBe(true);
      expect(queue.getQueue()).toHaveLength(0);
    });

    it('should not remove running task', () => {
      queue.add(mockTask);
      expect(queue.remove('task-1')).toBe(false);
    });

    it('should return false for non-existent task', () => {
      expect(queue.remove('non-existent')).toBe(false);
    });
  });

  describe('pause and resume', () => {
    it('should pause queued task', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });

      expect(queue.pause('task-2')).toBe(true);
      const task = queue.getQueue().find((t) => t.id === 'task-2');
      expect(task?.status).toBe(RenderTaskStatus.PAUSED);
    });

    it('should not start paused tasks', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.pause('task-2');

      queue.completeTask('task-1');

      expect(queue.getRunningTasks()).toHaveLength(0);
      expect(queue.getQueue()).toHaveLength(1);
    });

    it('should resume paused task', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.pause('task-2');

      queue.completeTask('task-1');
      expect(queue.getRunningTasks()).toHaveLength(0);

      queue.resume('task-2');
      expect(queue.getRunningTasks()).toHaveLength(1);
    });
  });

  describe('clear', () => {
    it('should clear all queued tasks', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.add({ ...mockTask, id: 'task-3' });

      queue.clear();
      expect(queue.getQueue()).toHaveLength(0);
      expect(queue.getRunningTasks()).toHaveLength(1); // Running task not affected
    });
  });

  describe('getStats', () => {
    it('should return correct stats', () => {
      queue.add({ ...mockTask, id: 'task-1' }, TaskPriority.HIGH);
      queue.add({ ...mockTask, id: 'task-2' }, TaskPriority.HIGH);
      queue.add({ ...mockTask, id: 'task-3' }, TaskPriority.MEDIUM);
      queue.add({ ...mockTask, id: 'task-4' }, TaskPriority.LOW);

      const stats = queue.getStats();
      expect(stats.total).toBe(4);
      expect(stats.running).toBe(2);
      expect(stats.queued).toBe(2);
      expect(stats.available).toBe(0);
      expect(stats.byPriority.high).toBe(0); // Both HIGH priority tasks are running
      expect(stats.byPriority.medium).toBe(1);
      expect(stats.byPriority.low).toBe(1);
    });
  });

  describe('completeTask', () => {
    it('should mark task as completed and start next', () => {
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.add({ ...mockTask, id: 'task-3' });

      expect(queue.getRunningTasks()).toHaveLength(2);

      queue.completeTask('task-1');

      expect(queue.getRunningTasks()).toHaveLength(2);
      expect(queue.getRunningTasks().find((t) => t.id === 'task-3')).toBeDefined();
    });

    it('should call onTaskComplete callback', () => {
      const onComplete = vi.fn();
      queue = new RenderQueue({ maxConcurrent: 1, onTaskComplete: onComplete });

      queue.add(mockTask);
      queue.completeTask('task-1');

      expect(onComplete).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'task-1', status: RenderTaskStatus.COMPLETED })
      );
    });
  });

  describe('failTask', () => {
    it('should mark task as failed and start next', () => {
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });

      const error = new Error('Test error');
      queue.failTask('task-1', error);

      expect(queue.getRunningTasks()).toHaveLength(1);
      expect(queue.getRunningTasks()[0].id).toBe('task-2');
    });

    it('should call onTaskFail callback', () => {
      const onFail = vi.fn();
      queue = new RenderQueue({ maxConcurrent: 1, onTaskFail: onFail });

      queue.add(mockTask);
      const error = new Error('Test error');
      queue.failTask('task-1', error);

      expect(onFail).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'task-1', status: RenderTaskStatus.FAILED }),
        error
      );
    });
  });

  describe('setMaxConcurrent', () => {
    it('should update max concurrent', () => {
      queue.setMaxConcurrent(3);
      expect(queue.getMaxConcurrent()).toBe(3);
    });

    it('should start queued tasks when increasing limit', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });

      expect(queue.getRunningTasks()).toHaveLength(1);

      queue.setMaxConcurrent(2);
      expect(queue.getRunningTasks()).toHaveLength(2);
    });

    it('should not allow less than 1', () => {
      queue.setMaxConcurrent(0);
      expect(queue.getMaxConcurrent()).toBe(1);
    });
  });

  describe('changePriority', () => {
    it('should change task priority and reorder', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' }, TaskPriority.LOW);
      queue.add({ ...mockTask, id: 'task-3' }, TaskPriority.MEDIUM);

      queue.changePriority('task-2', TaskPriority.HIGH);

      const queuedTasks = queue.getQueue();
      expect(queuedTasks[0].id).toBe('task-2');
      expect(queuedTasks[1].id).toBe('task-3');
    });

    it('should return false for non-existent task', () => {
      expect(queue.changePriority('non-existent', TaskPriority.HIGH)).toBe(false);
    });
  });

  describe('getTaskPosition', () => {
    it('should return correct position', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.add({ ...mockTask, id: 'task-3' });

      expect(queue.getTaskPosition('task-2')).toBe(1);
      expect(queue.getTaskPosition('task-3')).toBe(2);
    });

    it('should return null for non-queued task', () => {
      queue.add(mockTask);
      expect(queue.getTaskPosition('task-1')).toBe(null); // Running, not in queue
    });
  });

  describe('hasAvailableSlot', () => {
    it('should return true when slot available', () => {
      expect(queue.hasAvailableSlot()).toBe(true);
      queue.add(mockTask);
      expect(queue.hasAvailableSlot()).toBe(true);
    });

    it('should return false when no slot available', () => {
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      expect(queue.hasAvailableSlot()).toBe(false);
    });
  });

  describe('getEstimatedWaitTime', () => {
    it('should estimate wait time based on position', () => {
      queue.setMaxConcurrent(1);
      queue.add({ ...mockTask, id: 'task-1' });
      queue.add({ ...mockTask, id: 'task-2' });
      queue.add({ ...mockTask, id: 'task-3' });

      const waitTime = queue.getEstimatedWaitTime('task-3');
      expect(waitTime).toBeGreaterThan(0);
    });

    it('should return null for running tasks', () => {
      queue.add(mockTask);
      expect(queue.getEstimatedWaitTime('task-1')).toBe(null);
    });
  });

  describe('callbacks', () => {
    it('should call onTaskStart when task starts', () => {
      const onStart = vi.fn();
      queue = new RenderQueue({ maxConcurrent: 1, onTaskStart: onStart });

      queue.add(mockTask);

      expect(onStart).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'task-1', status: RenderTaskStatus.RUNNING })
      );
    });
  });
});
