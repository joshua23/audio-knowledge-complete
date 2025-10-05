/**
 * 渲染队列管理器
 * 支持多任务排队、优先级、并发控制
 */

import type { RenderTask } from '../../types/render.types';
import { RenderTaskStatus } from '../../types/render.types';

export enum TaskPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export interface QueuedTask extends RenderTask {
  priority: TaskPriority;
  addedAt: Date;
}

export interface QueueOptions {
  maxConcurrent?: number;
  onTaskStart?: (task: QueuedTask) => void;
  onTaskComplete?: (task: QueuedTask) => void;
  onTaskFail?: (task: QueuedTask, error: Error) => void;
}

export class RenderQueue {
  private queue: QueuedTask[] = [];
  private running: Map<string, QueuedTask> = new Map();
  private maxConcurrent: number;
  private callbacks: QueueOptions;

  constructor(options: QueueOptions = {}) {
    this.maxConcurrent = options.maxConcurrent || 1;
    this.callbacks = options;
  }

  /**
   * 添加任务到队列
   */
  add(task: RenderTask, priority: TaskPriority = TaskPriority.MEDIUM): void {
    const queuedTask: QueuedTask = {
      ...task,
      priority,
      addedAt: new Date(),
    };

    // 按优先级插入
    const insertIndex = this.findInsertIndex(priority);
    this.queue.splice(insertIndex, 0, queuedTask);

    // 尝试处理下一个任务
    this.processNext();
  }

  /**
   * 从队列中移除任务
   */
  remove(taskId: string): boolean {
    // 检查是否在运行中
    if (this.running.has(taskId)) {
      console.warn('[RenderQueue] Cannot remove running task:', taskId);
      return false;
    }

    // 从队列中移除
    const index = this.queue.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      this.queue.splice(index, 1);
      return true;
    }

    return false;
  }

  /**
   * 暂停任务（标记状态，实际暂停需要渲染器支持）
   */
  pause(taskId: string): boolean {
    const task = this.queue.find((t) => t.id === taskId) || this.running.get(taskId);
    if (task && task.status !== RenderTaskStatus.PAUSED) {
      task.status = RenderTaskStatus.PAUSED;
      return true;
    }
    return false;
  }

  /**
   * 恢复暂停的任务
   */
  resume(taskId: string): boolean {
    const task = this.queue.find((t) => t.id === taskId);
    if (task && task.status === RenderTaskStatus.PAUSED) {
      task.status = RenderTaskStatus.PENDING;
      this.processNext();
      return true;
    }
    return false;
  }

  /**
   * 清空队列（不影响正在运行的任务）
   */
  clear(): void {
    this.queue = [];
  }

  /**
   * 获取队列中的所有任务
   */
  getQueue(): QueuedTask[] {
    return [...this.queue];
  }

  /**
   * 获取正在运行的任务
   */
  getRunningTasks(): QueuedTask[] {
    return Array.from(this.running.values());
  }

  /**
   * 获取队列统计信息
   */
  getStats() {
    return {
      total: this.queue.length + this.running.size,
      queued: this.queue.length,
      running: this.running.size,
      available: this.maxConcurrent - this.running.size,
      byPriority: {
        high: this.queue.filter((t) => t.priority === TaskPriority.HIGH).length,
        medium: this.queue.filter((t) => t.priority === TaskPriority.MEDIUM).length,
        low: this.queue.filter((t) => t.priority === TaskPriority.LOW).length,
      },
    };
  }

  /**
   * 设置最大并发数
   */
  setMaxConcurrent(max: number): void {
    this.maxConcurrent = Math.max(1, max);
    this.processNext();
  }

  /**
   * 获取最大并发数
   */
  getMaxConcurrent(): number {
    return this.maxConcurrent;
  }

  /**
   * 处理下一个任务
   */
  processNext(): void {
    // 检查是否还能运行更多任务
    while (this.running.size < this.maxConcurrent && this.queue.length > 0) {
      // 找到第一个未暂停的任务
      const nextIndex = this.queue.findIndex(
        (t) => t.status !== RenderTaskStatus.PAUSED
      );

      if (nextIndex === -1) {
        // 所有任务都暂停了
        break;
      }

      const task = this.queue.splice(nextIndex, 1)[0];
      this.startTask(task);
    }
  }

  /**
   * 启动任务
   */
  private startTask(task: QueuedTask): void {
    task.status = RenderTaskStatus.RUNNING;
    task.startedAt = new Date();
    this.running.set(task.id, task);

    // 触发回调
    if (this.callbacks.onTaskStart) {
      this.callbacks.onTaskStart(task);
    }
  }

  /**
   * 标记任务完成
   */
  completeTask(taskId: string): void {
    const task = this.running.get(taskId);
    if (task) {
      task.status = RenderTaskStatus.COMPLETED;
      task.completedAt = new Date();
      this.running.delete(taskId);

      // 触发回调
      if (this.callbacks.onTaskComplete) {
        this.callbacks.onTaskComplete(task);
      }

      // 处理下一个任务
      this.processNext();
    }
  }

  /**
   * 标记任务失败
   */
  failTask(taskId: string, error: Error): void {
    const task = this.running.get(taskId);
    if (task) {
      task.status = RenderTaskStatus.FAILED;
      task.completedAt = new Date();
      this.running.delete(taskId);

      // 触发回调
      if (this.callbacks.onTaskFail) {
        this.callbacks.onTaskFail(task, error);
      }

      // 处理下一个任务
      this.processNext();
    }
  }

  /**
   * 查找插入位置（按优先级排序）
   */
  private findInsertIndex(priority: TaskPriority): number {
    const priorityOrder = {
      [TaskPriority.HIGH]: 0,
      [TaskPriority.MEDIUM]: 1,
      [TaskPriority.LOW]: 2,
    };

    const targetPriority = priorityOrder[priority];

    for (let i = 0; i < this.queue.length; i++) {
      const currentPriority = priorityOrder[this.queue[i].priority];
      if (currentPriority > targetPriority) {
        return i;
      }
    }

    return this.queue.length;
  }

  /**
   * 更改任务优先级
   */
  changePriority(taskId: string, newPriority: TaskPriority): boolean {
    const index = this.queue.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      const task = this.queue.splice(index, 1)[0];
      task.priority = newPriority;

      const insertIndex = this.findInsertIndex(newPriority);
      this.queue.splice(insertIndex, 0, task);
      return true;
    }
    return false;
  }

  /**
   * 获取任务位置
   */
  getTaskPosition(taskId: string): number | null {
    const index = this.queue.findIndex((t) => t.id === taskId);
    return index !== -1 ? index + 1 : null; // 返回 1-based 位置
  }

  /**
   * 检查是否有空闲槽位
   */
  hasAvailableSlot(): boolean {
    return this.running.size < this.maxConcurrent;
  }

  /**
   * 获取预计等待时间（基于当前运行任务的平均时间）
   */
  getEstimatedWaitTime(taskId: string): number | null {
    const position = this.getTaskPosition(taskId);
    if (position === null) return null;

    // 简化计算：假设每个任务平均 5 分钟
    const avgTaskTime = 5 * 60 * 1000; // 5 minutes in ms
    const tasksAhead = position - 1;
    const slotsAvailable = this.maxConcurrent;

    return Math.ceil(tasksAhead / slotsAvailable) * avgTaskTime;
  }
}
