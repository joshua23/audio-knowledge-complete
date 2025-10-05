/**
 * 渲染队列 UI 组件
 * 显示队列任务列表、正在运行的任务和队列统计信息
 */

import React from 'react';
import {
  useRenderStore,
  useQueuedTasks,
  useRunningTasks,
  useQueueStats,
  useMaxConcurrent,
} from '../../stores/render-store';
import { TaskPriority } from '../../services/render/render-queue';
import { RenderTaskStatus } from '../../types/render.types';
import {
  Play,
  Pause,
  X,
  ChevronUp,
  ChevronDown,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

export const RenderQueue: React.FC = () => {
  const queuedTasks = useQueuedTasks();
  const runningTasks = useRunningTasks();
  const stats = useQueueStats();
  const maxConcurrent = useMaxConcurrent();

  const {
    pauseQueuedTask,
    resumeQueuedTask,
    removeFromQueue,
    changePriority,
    setMaxConcurrent,
    clearQueue,
  } = useRenderStore();

  // 优先级颜色映射
  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.HIGH:
        return 'text-red-500';
      case TaskPriority.MEDIUM:
        return 'text-yellow-500';
      case TaskPriority.LOW:
        return 'text-green-500';
      default:
        return 'text-gray-500';
    }
  };

  // 状态图标
  const getStatusIcon = (status: RenderTaskStatus) => {
    switch (status) {
      case RenderTaskStatus.RUNNING:
        return <Play className="w-4 h-4 text-blue-500" />;
      case RenderTaskStatus.PAUSED:
        return <Pause className="w-4 h-4 text-yellow-500" />;
      case RenderTaskStatus.COMPLETED:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case RenderTaskStatus.FAILED:
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* 队列统计 */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-3">队列统计</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{stats.total}</div>
            <div className="text-sm text-gray-400">总任务</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{stats.running}</div>
            <div className="text-sm text-gray-400">运行中</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">{stats.queued}</div>
            <div className="text-sm text-gray-400">排队中</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">{stats.available}</div>
            <div className="text-sm text-gray-400">可用槽位</div>
          </div>
        </div>

        {/* 并发控制 */}
        <div className="mt-4 flex items-center gap-3">
          <label className="text-sm text-gray-400">最大并发数：</label>
          <input
            type="number"
            min="1"
            max="10"
            value={maxConcurrent}
            onChange={(e) => setMaxConcurrent(Number(e.target.value))}
            className="w-20 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white"
          />
          <button
            onClick={() => clearQueue()}
            className="ml-auto px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
            disabled={queuedTasks.length === 0}
          >
            清空队列
          </button>
        </div>
      </div>

      {/* 正在运行的任务 */}
      {runningTasks.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">正在运行</h3>
          <div className="space-y-2">
            {runningTasks.map((task) => (
              <div
                key={task.id}
                className="bg-gray-700 rounded p-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 flex-1">
                  {getStatusIcon(task.status)}
                  <div className="flex-1">
                    <div className="text-sm font-medium">{task.config.outputPath}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      优先级:{' '}
                      <span className={getPriorityColor(task.priority)}>
                        {task.priority.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${task.progress?.percent || 0}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-400">
                    {task.progress?.percent || 0}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 队列任务 */}
      {queuedTasks.length > 0 ? (
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">
            队列任务 ({queuedTasks.length})
          </h3>
          <div className="space-y-2">
            {queuedTasks.map((task, index) => (
              <div
                key={task.id}
                className="bg-gray-700 rounded p-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-sm text-gray-400 w-6">#{index + 1}</div>
                  {getStatusIcon(task.status)}
                  <div className="flex-1">
                    <div className="text-sm font-medium">{task.config.outputPath}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      优先级:{' '}
                      <span className={getPriorityColor(task.priority)}>
                        {task.priority.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center gap-2">
                  {/* 优先级调整 */}
                  <div className="flex flex-col">
                    <button
                      onClick={() => changePriority(task.id, TaskPriority.HIGH)}
                      className="p-1 hover:bg-gray-600 rounded"
                      title="提高优先级"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => changePriority(task.id, TaskPriority.LOW)}
                      className="p-1 hover:bg-gray-600 rounded"
                      title="降低优先级"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 暂停/恢复 */}
                  {task.status === RenderTaskStatus.PAUSED ? (
                    <button
                      onClick={() => resumeQueuedTask(task.id)}
                      className="p-2 bg-green-600 hover:bg-green-700 rounded"
                      title="恢复"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => pauseQueuedTask(task.id)}
                      className="p-2 bg-yellow-600 hover:bg-yellow-700 rounded"
                      title="暂停"
                    >
                      <Pause className="w-4 h-4" />
                    </button>
                  )}

                  {/* 删除 */}
                  <button
                    onClick={() => removeFromQueue(task.id)}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded"
                    title="删除"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">队列为空</p>
          <p className="text-sm text-gray-500 mt-1">
            添加任务到队列以批量处理渲染
          </p>
        </div>
      )}
    </div>
  );
};
