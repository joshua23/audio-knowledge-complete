/**
 * 渲染状态管理 Store
 * 使用 Zustand 管理渲染任务、进度和配置
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  RenderConfig,
  RenderTask,
  RenderProgress,
  RenderResult,
} from '../types/render.types';
import { RenderTaskStatus, RenderErrorType } from '../types/render.types';
import { RemotionRenderer } from '../services/render/remotion-renderer';
import { RenderQueue, TaskPriority, type QueuedTask } from '../services/render/render-queue';
import { OutputManager } from '../services/output/output-manager';

interface RenderState {
  // 当前渲染任务
  currentTask: RenderTask | null;

  // 渲染历史
  history: RenderTask[];

  // 默认渲染配置
  config: Partial<RenderConfig>;

  // 渲染器实例（不持久化）
  renderer: RemotionRenderer | null;

  // 渲染队列（不持久化）
  queue: RenderQueue | null;

  // 队列任务列表
  queuedTasks: QueuedTask[];

  // 正在运行的队列任务
  runningTasks: QueuedTask[];

  // 最大并发数
  maxConcurrent: number;

  // 输出文件管理器（不持久化）
  outputManager: OutputManager;

  // 计算属性
  isRendering: boolean;

  // Actions
  startRender: (config: RenderConfig) => Promise<void>;
  cancelRender: () => void;
  updateProgress: (progress: RenderProgress) => void;
  completeRender: (result: RenderResult) => void;
  failRender: (error: Error) => void;
  updateConfig: (config: Partial<RenderConfig>) => void;
  clearHistory: () => void;
  removeFromHistory: (taskId: string) => void;
  getTaskById: (taskId: string) => RenderTask | undefined;

  // Queue Actions
  addToQueue: (config: RenderConfig, priority?: TaskPriority) => void;
  removeFromQueue: (taskId: string) => boolean;
  pauseQueuedTask: (taskId: string) => boolean;
  resumeQueuedTask: (taskId: string) => boolean;
  clearQueue: () => void;
  setMaxConcurrent: (max: number) => void;
  changePriority: (taskId: string, priority: TaskPriority) => boolean;
  getQueueStats: () => ReturnType<RenderQueue['getStats']>;
  initializeQueue: () => void;
}

export const useRenderStore = create<RenderState>()(
  persist(
    (set, get) => ({
      // 初始状态
      currentTask: null,
      history: [],
      config: {
        codec: 'h264',
        quality: 80,
        pixelFormat: 'yuv420p',
        imageFormat: 'jpeg',
        overwrite: true,
        verbose: false,
      },
      renderer: null,
      queue: null,
      queuedTasks: [],
      runningTasks: [],
      maxConcurrent: 1,
      outputManager: new OutputManager(),
      isRendering: false,

      // 启动渲染
      startRender: async (config: RenderConfig) => {
        const state = get();

        // 如果正在渲染，不允许启动新任务
        if (state.isRendering) {
          console.warn('[RenderStore] 已有渲染任务正在进行');
          return;
        }

        // 创建渲染任务
        const task: RenderTask = {
          id: `render-${Date.now()}`,
          config,
          status: RenderTaskStatus.PENDING,
          progress: null,
          result: null,
          createdAt: new Date(),
        };

        set({ currentTask: task, isRendering: true });

        try {
          // 创建渲染器实例
          const renderer = new RemotionRenderer();

          // 设置进度回调
          renderer.onProgress((progress) => {
            get().updateProgress(progress);
          });

          // 更新任务状态为运行中
          set((state) => {
            if (!state.currentTask) return {};

            const updatedTask: RenderTask = {
              ...state.currentTask,
              status: RenderTaskStatus.RUNNING,
              startedAt: new Date(),
            };

            return { currentTask: updatedTask };
          });

          // 开始渲染
          const result = await renderer.render(config);

          // 完成渲染
          get().completeRender(result);
        } catch (error) {
          // 渲染失败
          get().failRender(error as Error);
        }
      },

      // 取消渲染
      cancelRender: () => {
        const state = get();

        if (!state.currentTask || !state.isRendering) {
          return;
        }

        // 更新任务状态
        const cancelledTask: RenderTask = {
          ...state.currentTask,
          status: RenderTaskStatus.CANCELLED,
          completedAt: new Date(),
        };

        set({
          currentTask: cancelledTask,
          history: [cancelledTask, ...state.history],
          isRendering: false,
        });
      },

      // 更新进度
      updateProgress: (progress: RenderProgress) => {
        set((state) => ({
          currentTask: state.currentTask
            ? {
                ...state.currentTask,
                progress,
              }
            : null,
        }));
      },

      // 完成渲染
      completeRender: (result: RenderResult) => {
        const state = get();

        if (!state.currentTask) return;

        const completedTask: RenderTask = {
          ...state.currentTask,
          status: result.success ? RenderTaskStatus.COMPLETED : RenderTaskStatus.FAILED,
          result,
          completedAt: new Date(),
        };

        // 如果渲染成功，添加到输出文件管理器
        if (result.success) {
          state.outputManager.addFile(result);
        }

        set({
          currentTask: completedTask,
          history: [completedTask, ...state.history],
          isRendering: false,
        });
      },

      // 渲染失败
      failRender: (error: Error) => {
        const state = get();

        if (!state.currentTask) return;

        const failedTask: RenderTask = {
          ...state.currentTask,
          status: RenderTaskStatus.FAILED,
          result: {
            success: false,
            error: {
              type: RenderErrorType.UNKNOWN,
              message: error.message,
              stack: error.stack,
            },
          },
          completedAt: new Date(),
        };

        set({
          currentTask: failedTask,
          history: [failedTask, ...state.history],
          isRendering: false,
        });
      },

      // 更新配置
      updateConfig: (newConfig: Partial<RenderConfig>) => {
        set((state) => ({
          config: {
            ...state.config,
            ...newConfig,
          },
        }));
      },

      // 清空历史
      clearHistory: () => {
        set({ history: [] });
      },

      // 从历史中移除任务
      removeFromHistory: (taskId: string) => {
        set((state) => ({
          history: state.history.filter((task) => task.id !== taskId),
        }));
      },

      // 根据 ID 获取任务
      getTaskById: (taskId: string) => {
        const state = get();
        return state.history.find((task) => task.id === taskId);
      },

      // 初始化队列
      initializeQueue: () => {
        const state = get();
        if (state.queue) return;

        const queue = new RenderQueue({
          maxConcurrent: state.maxConcurrent,
          onTaskStart: (task) => {
            set({ runningTasks: queue.getRunningTasks() });
            console.log('[RenderStore] Queue task started:', task.id);
          },
          onTaskComplete: (task) => {
            // 添加成功的渲染到输出文件管理器
            if (task.result?.success) {
              state.outputManager.addFile(task.result);
            }

            set({
              queuedTasks: queue.getQueue(),
              runningTasks: queue.getRunningTasks(),
            });
            console.log('[RenderStore] Queue task completed:', task.id);
          },
          onTaskFail: (task, error) => {
            set({
              queuedTasks: queue.getQueue(),
              runningTasks: queue.getRunningTasks(),
            });
            console.error('[RenderStore] Queue task failed:', task.id, error);
          },
        });

        set({ queue });
      },

      // 添加任务到队列
      addToQueue: (config: RenderConfig, priority = TaskPriority.MEDIUM) => {
        const state = get();

        // 确保队列已初始化
        if (!state.queue) {
          get().initializeQueue();
        }

        const task: RenderTask = {
          id: `queue-${Date.now()}`,
          config,
          status: RenderTaskStatus.PENDING,
          progress: null,
          result: null,
          createdAt: new Date(),
        };

        state.queue?.add(task, priority);

        // 更新状态
        set({
          queuedTasks: state.queue?.getQueue() || [],
          runningTasks: state.queue?.getRunningTasks() || [],
        });
      },

      // 从队列中移除任务
      removeFromQueue: (taskId: string) => {
        const state = get();
        const success = state.queue?.remove(taskId) || false;

        if (success) {
          set({
            queuedTasks: state.queue?.getQueue() || [],
          });
        }

        return success;
      },

      // 暂停队列任务
      pauseQueuedTask: (taskId: string) => {
        const state = get();
        const success = state.queue?.pause(taskId) || false;

        if (success) {
          set({
            queuedTasks: state.queue?.getQueue() || [],
            runningTasks: state.queue?.getRunningTasks() || [],
          });
        }

        return success;
      },

      // 恢复队列任务
      resumeQueuedTask: (taskId: string) => {
        const state = get();
        const success = state.queue?.resume(taskId) || false;

        if (success) {
          set({
            queuedTasks: state.queue?.getQueue() || [],
            runningTasks: state.queue?.getRunningTasks() || [],
          });
        }

        return success;
      },

      // 清空队列
      clearQueue: () => {
        const state = get();
        state.queue?.clear();

        set({
          queuedTasks: [],
        });
      },

      // 设置最大并发数
      setMaxConcurrent: (max: number) => {
        const state = get();
        state.queue?.setMaxConcurrent(max);

        set({
          maxConcurrent: max,
          runningTasks: state.queue?.getRunningTasks() || [],
        });
      },

      // 更改任务优先级
      changePriority: (taskId: string, priority: TaskPriority) => {
        const state = get();
        const success = state.queue?.changePriority(taskId, priority) || false;

        if (success) {
          set({
            queuedTasks: state.queue?.getQueue() || [],
          });
        }

        return success;
      },

      // 获取队列统计信息
      getQueueStats: () => {
        const state = get();
        return (
          state.queue?.getStats() || {
            total: 0,
            queued: 0,
            running: 0,
            available: state.maxConcurrent,
            byPriority: { high: 0, medium: 0, low: 0 },
          }
        );
      },
    }),
    {
      name: 'render-store',
      // 仅持久化配置和历史，不持久化当前任务、渲染器和队列
      partialize: (state) => ({
        config: state.config,
        history: state.history.slice(0, 20), // 只保留最近 20 条历史
        maxConcurrent: state.maxConcurrent,
      }),
    }
  )
);

/**
 * Selector hooks for better performance
 */

// 获取渲染状态
export const useIsRendering = () => useRenderStore((state) => state.isRendering);

// 获取当前进度
export const useCurrentProgress = () =>
  useRenderStore((state) => state.currentTask?.progress || null);

// 获取渲染历史
export const useRenderHistory = () => useRenderStore((state) => state.history);

// 获取渲染配置
export const useRenderConfig = () => useRenderStore((state) => state.config);

// 获取队列任务
export const useQueuedTasks = () => useRenderStore((state) => state.queuedTasks);

// 获取正在运行的任务
export const useRunningTasks = () => useRenderStore((state) => state.runningTasks);

// 获取队列统计
export const useQueueStats = () => useRenderStore((state) => state.getQueueStats());

// 获取最大并发数
export const useMaxConcurrent = () => useRenderStore((state) => state.maxConcurrent);

// 获取输出文件管理器
export const useOutputManager = () => useRenderStore((state) => state.outputManager);
