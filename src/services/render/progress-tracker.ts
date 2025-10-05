/**
 * 渲染进度追踪器
 * 提供进度跟踪、估算和回调机制
 */

import type { RenderProgress, RenderStage } from '../../types/render.types';

export type ProgressCallback = (progress: RenderProgress) => void;

export interface ProgressTrackerOptions {
  onProgress?: ProgressCallback;
  updateInterval?: number; // 最小更新间隔（毫秒）
}

export class ProgressTracker {
  private currentProgress: RenderProgress | null = null;
  private callbacks: Set<ProgressCallback> = new Set();
  private lastUpdateTime: number = 0;
  private updateInterval: number;

  constructor(options: ProgressTrackerOptions = {}) {
    this.updateInterval = options.updateInterval || 100; // 默认100ms更新一次
    if (options.onProgress) {
      this.callbacks.add(options.onProgress);
    }
  }

  /**
   * 注册进度回调
   */
  onProgress(callback: ProgressCallback): () => void {
    this.callbacks.add(callback);

    // 返回取消注册函数
    return () => {
      this.callbacks.delete(callback);
    };
  }

  /**
   * 更新进度
   */
  update(progress: Partial<RenderProgress>): void {
    const now = Date.now();

    // 检查是否需要节流（除非是重要的状态变更）
    const isImportantUpdate =
      progress.stage !== undefined &&
      progress.stage !== this.currentProgress?.stage;

    if (!isImportantUpdate && now - this.lastUpdateTime < this.updateInterval) {
      return;
    }

    // 合并进度数据
    this.currentProgress = {
      ...this.createDefaultProgress(),
      ...this.currentProgress,
      ...progress,
    };

    // 通知所有监听器
    this.notifyCallbacks();
    this.lastUpdateTime = now;
  }

  /**
   * 设置完整进度
   */
  setProgress(progress: RenderProgress): void {
    this.currentProgress = progress;
    this.notifyCallbacks();
    this.lastUpdateTime = Date.now();
  }

  /**
   * 获取当前进度
   */
  getCurrentProgress(): RenderProgress | null {
    return this.currentProgress;
  }

  /**
   * 重置进度
   */
  reset(): void {
    this.currentProgress = null;
    this.lastUpdateTime = 0;
  }

  /**
   * 清除所有回调
   */
  clearCallbacks(): void {
    this.callbacks.clear();
  }

  /**
   * 通知所有回调函数
   */
  private notifyCallbacks(): void {
    if (!this.currentProgress) return;

    this.callbacks.forEach((callback) => {
      try {
        callback(this.currentProgress!);
      } catch (error) {
        console.error('[ProgressTracker] Error in progress callback:', error);
      }
    });
  }

  /**
   * 创建默认进度对象
   */
  private createDefaultProgress(): RenderProgress {
    return {
      renderedFrames: 0,
      totalFrames: 0,
      percent: 0,
      timeElapsed: 0,
      timeRemaining: 0,
      fps: 0,
      stage: 'bundling' as RenderStage,
    };
  }

  /**
   * 计算估算时间
   * @param renderedFrames 已渲染帧数
   * @param totalFrames 总帧数
   * @param timeElapsed 已用时间（毫秒）
   * @returns 剩余时间（毫秒）
   */
  static estimateTimeRemaining(
    renderedFrames: number,
    totalFrames: number,
    timeElapsed: number
  ): number {
    if (renderedFrames === 0 || renderedFrames >= totalFrames) {
      return 0;
    }

    const avgTimePerFrame = timeElapsed / renderedFrames;
    const remainingFrames = totalFrames - renderedFrames;
    return Math.round(avgTimePerFrame * remainingFrames);
  }

  /**
   * 计算 FPS
   * @param renderedFrames 已渲染帧数
   * @param timeElapsed 已用时间（毫秒）
   * @returns FPS
   */
  static calculateFPS(renderedFrames: number, timeElapsed: number): number {
    if (timeElapsed === 0) return 0;
    return Math.round((renderedFrames / timeElapsed) * 1000 * 10) / 10;
  }

  /**
   * 计算百分比
   * @param current 当前值
   * @param total 总值
   * @returns 百分比（0-100）
   */
  static calculatePercent(current: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((current / total) * 100 * 10) / 10;
  }

  /**
   * 格式化时间
   * @param milliseconds 毫秒数
   * @returns 格式化的时间字符串（如 "2m 30s"）
   */
  static formatTime(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  /**
   * 格式化文件大小
   * @param bytes 字节数
   * @returns 格式化的大小字符串（如 "45.2 MB"）
   */
  static formatFileSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  /**
   * 获取阶段的显示名称
   */
  static getStageName(stage: RenderStage): string {
    const stageNames: Record<RenderStage, string> = {
      bundling: '打包中',
      rendering: '渲染中',
      encoding: '编码中',
      finalizing: '最终处理',
      completed: '完成',
      failed: '失败',
    };

    return stageNames[stage] || stage;
  }

  /**
   * 获取阶段的进度百分比范围
   * 用于多阶段渲染的总体进度计算
   */
  static getStageProgressRange(stage: RenderStage): [number, number] {
    const ranges: Record<RenderStage, [number, number]> = {
      bundling: [0, 10],      // 0-10%
      rendering: [10, 80],    // 10-80%
      encoding: [80, 95],     // 80-95%
      finalizing: [95, 100],  // 95-100%
      completed: [100, 100],  // 100%
      failed: [0, 0],         // 失败时归零
    };

    return ranges[stage] || [0, 0];
  }

  /**
   * 计算多阶段总进度
   * @param stage 当前阶段
   * @param stagePercent 当前阶段进度（0-100）
   * @returns 总进度（0-100）
   */
  static calculateOverallProgress(stage: RenderStage, stagePercent: number): number {
    const [rangeStart, rangeEnd] = ProgressTracker.getStageProgressRange(stage);
    const rangeSize = rangeEnd - rangeStart;
    return Math.round((rangeStart + (rangeSize * stagePercent) / 100) * 10) / 10;
  }
}
