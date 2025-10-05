/**
 * 渲染面板组件
 * 提供渲染配置、启动渲染、显示进度等功能
 */

import React, { useState, useEffect } from 'react';
import type { RenderConfig } from '../../types/render.types';
import { RenderProgress, CircularRenderProgress } from './RenderProgress';
import { RenderQueue } from './RenderQueue';
import { useRenderStore } from '../../stores/render-store';
import { TaskPriority } from '../../services/render/render-queue';

export const RenderPanel: React.FC = () => {
  const {
    currentTask,
    isRendering,
    startRender,
    cancelRender,
    config,
    updateConfig,
    addToQueue,
    initializeQueue,
  } = useRenderStore();

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState<'render' | 'queue'>('render');

  // 初始化队列
  useEffect(() => {
    initializeQueue();
  }, [initializeQueue]);

  // 处理渲染启动
  const handleStartRender = () => {
    // TODO: 从项目获取实际的 projectId 和 compositionId
    const renderConfig: RenderConfig = {
      projectId: 'current-project',
      compositionId: 'VideoComposition',
      outputPath: `/tmp/output-${Date.now()}.mp4`,
      codec: config.codec || 'h264',
      pixelFormat: config.pixelFormat,
      crf: config.crf,
      quality: config.quality,
      concurrency: config.concurrency,
      imageFormat: config.imageFormat,
      overwrite: config.overwrite,
      verbose: config.verbose,
    };

    startRender(renderConfig);
  };

  // 处理渲染取消
  const handleCancelRender = () => {
    if (confirm('确定要取消渲染吗？')) {
      cancelRender();
    }
  };

  // 添加到队列
  const handleAddToQueue = (priority: TaskPriority = TaskPriority.MEDIUM) => {
    const renderConfig: RenderConfig = {
      projectId: 'current-project',
      compositionId: 'VideoComposition',
      outputPath: `/tmp/queue-output-${Date.now()}.mp4`,
      codec: config.codec || 'h264',
      pixelFormat: config.pixelFormat,
      crf: config.crf,
      quality: config.quality,
      concurrency: config.concurrency,
      imageFormat: config.imageFormat,
      overwrite: config.overwrite,
      verbose: config.verbose,
    };

    addToQueue(renderConfig, priority);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      {/* 标题 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🎬</span>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">视频渲染</h2>
        </div>

        {/* 选项卡切换 */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('render')}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === 'render'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            立即渲染
          </button>
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === 'queue'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            队列管理
          </button>
        </div>
      </div>

      {/* 渲染配置 */}
      {!isRendering && activeTab === 'render' && (
        <div className="space-y-4 mb-6">
          {/* 基础设置 */}
          <div className="grid grid-cols-2 gap-4">
            {/* 编码格式 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                编码格式
              </label>
              <select
                value={config.codec}
                onChange={(e) =>
                  updateConfig({ codec: e.target.value as RenderConfig['codec'] })
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="h264">H.264 (兼容性好)</option>
                <option value="h265">H.265 (更小)</option>
                <option value="vp9">VP9 (开源)</option>
                <option value="prores">ProRes (高质量)</option>
              </select>
            </div>

            {/* 质量等级 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                质量等级
              </label>
              <select
                value={config.quality || 80}
                onChange={(e) => updateConfig({ quality: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="50">低质量 (快速预览)</option>
                <option value="80">中等质量 (推荐)</option>
                <option value="100">高质量 (最佳)</option>
              </select>
            </div>
          </div>

          {/* 高级设置切换 */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            {showAdvanced ? '隐藏' : '显示'}高级设置
          </button>

          {/* 高级设置 */}
          {showAdvanced && (
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-md">
              {/* 并发数 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  并发帧数
                </label>
                <input
                  type="number"
                  value={config.concurrency || ''}
                  onChange={(e) =>
                    updateConfig({
                      concurrency: e.target.value ? parseInt(e.target.value) : undefined,
                    })
                  }
                  placeholder="自动"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* 像素格式 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  像素格式
                </label>
                <select
                  value={config.pixelFormat || 'yuv420p'}
                  onChange={(e) =>
                    updateConfig({
                      pixelFormat: e.target.value as RenderConfig['pixelFormat'],
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="yuv420p">YUV 4:2:0 (标准)</option>
                  <option value="yuv444p">YUV 4:4:4 (高质量)</option>
                </select>
              </div>

              {/* CRF */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  CRF 值 (0-51, 越小质量越高)
                </label>
                <input
                  type="number"
                  value={config.crf || ''}
                  onChange={(e) =>
                    updateConfig({ crf: e.target.value ? parseInt(e.target.value) : undefined })
                  }
                  placeholder="18"
                  min="0"
                  max="51"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* 图像格式 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  中间帧格式
                </label>
                <select
                  value={config.imageFormat || 'jpeg'}
                  onChange={(e) =>
                    updateConfig({
                      imageFormat: e.target.value as RenderConfig['imageFormat'],
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="jpeg">JPEG (快速)</option>
                  <option value="png">PNG (无损)</option>
                </select>
              </div>
            </div>
          )}

          {/* 渲染按钮 */}
          <div className="flex gap-3">
            <button
              onClick={handleStartRender}
              className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors shadow-md hover:shadow-lg"
            >
              立即渲染
            </button>
            <div className="relative group">
              <button
                onClick={() => handleAddToQueue(TaskPriority.MEDIUM)}
                className="py-3 px-6 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors shadow-md hover:shadow-lg"
              >
                添加到队列
              </button>
              {/* 优先级下拉菜单 */}
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <button
                  onClick={() => handleAddToQueue(TaskPriority.HIGH)}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-t-md"
                >
                  高优先级
                </button>
                <button
                  onClick={() => handleAddToQueue(TaskPriority.MEDIUM)}
                  className="block w-full text-left px-4 py-2 text-sm text-yellow-600 dark:text-yellow-400 hover:bg-gray-100 dark:hover:bg-gray-600"
                >
                  中优先级
                </button>
                <button
                  onClick={() => handleAddToQueue(TaskPriority.LOW)}
                  className="block w-full text-left px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-b-md"
                >
                  低优先级
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 队列视图 */}
      {activeTab === 'queue' && <RenderQueue />}

      {/* 渲染进度 */}
      {isRendering && currentTask?.progress && activeTab === 'render' && (
        <div className="space-y-6">
          {/* 环形进度 + 线性进度 */}
          <div className="flex gap-6 items-start">
            {/* 环形进度指示器 */}
            <div className="flex-shrink-0">
              <CircularRenderProgress progress={currentTask.progress} size={140} />
            </div>

            {/* 详细进度信息 */}
            <div className="flex-1">
              <RenderProgress progress={currentTask.progress} />
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <button
              onClick={handleCancelRender}
              className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition-colors"
            >
              取消渲染
            </button>
            <button
              disabled
              className="flex-1 py-2 px-4 bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 font-medium rounded-md cursor-not-allowed"
            >
              暂停（即将推出）
            </button>
          </div>
        </div>
      )}

      {/* 渲染完成 */}
      {!isRendering && currentTask?.result?.success && activeTab === 'render' && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">✅</span>
            <span className="text-lg font-semibold text-green-800 dark:text-green-200">
              渲染完成！
            </span>
          </div>
          {currentTask.result.outputPath && (
            <p className="text-sm text-green-700 dark:text-green-300">
              输出文件：{currentTask.result.outputPath}
            </p>
          )}
        </div>
      )}

      {/* 渲染失败 */}
      {!isRendering && currentTask?.result?.error && activeTab === 'render' && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">❌</span>
            <span className="text-lg font-semibold text-red-800 dark:text-red-200">
              渲染失败
            </span>
          </div>
          <p className="text-sm text-red-700 dark:text-red-300">
            {currentTask.result.error.message}
          </p>
        </div>
      )}
    </div>
  );
};
