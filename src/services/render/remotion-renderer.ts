/**
 * Remotion 渲染器封装
 * 提供视频渲染的核心功能
 */

import { bundle } from '@remotion/bundler';
import {
  renderMedia,
  getCompositions,
  RenderMediaOnProgress,
  OnStartData,
} from '@remotion/renderer';
import path from 'path';
import { existsSync } from 'fs';
import type {
  RenderConfig,
  RenderResult,
  RenderProgress,
  RenderError,
  RenderStage,
} from '../../types/render.types';
import { RenderErrorType } from '../../types/render.types';

export interface Composition {
  id: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  defaultProps?: Record<string, unknown>;
}

export type ProgressCallback = (progress: RenderProgress) => void;

export class RemotionRenderer {
  private bundleCache: string | null = null;
  private progressCallback: ProgressCallback | null = null;
  private startTime: number = 0;

  /**
   * 设置进度回调函数
   */
  onProgress(callback: ProgressCallback): void {
    this.progressCallback = callback;
  }

  /**
   * 获取可用的视频组合
   */
  async getCompositions(): Promise<Composition[]> {
    try {
      const bundleLocation = await this.ensureBundle();
      const compositions = await getCompositions(bundleLocation, {
        inputProps: {},
      });

      return compositions.map((comp) => ({
        id: comp.id,
        width: comp.width,
        height: comp.height,
        fps: comp.fps,
        durationInFrames: comp.durationInFrames,
        defaultProps: comp.defaultProps,
      }));
    } catch (error) {
      throw this.createRenderError(
        RenderErrorType.BUNDLING_FAILED,
        'Failed to get compositions',
        error
      );
    }
  }

  /**
   * 验证渲染配置
   */
  async validateConfig(config: RenderConfig): Promise<boolean> {
    // 检查必填字段
    if (!config.projectId || !config.compositionId) {
      throw this.createRenderError(
        RenderErrorType.INVALID_CONFIG,
        'Missing required fields: projectId or compositionId'
      );
    }

    // 检查输出路径
    if (!config.outputPath) {
      throw this.createRenderError(
        RenderErrorType.INVALID_CONFIG,
        'Missing required field: outputPath'
      );
    }

    // 检查输出目录是否存在
    const outputDir = path.dirname(config.outputPath);
    if (!existsSync(outputDir)) {
      throw this.createRenderError(
        RenderErrorType.FILE_WRITE_ERROR,
        `Output directory does not exist: ${outputDir}`
      );
    }

    // 检查文件是否已存在
    if (!config.overwrite && existsSync(config.outputPath)) {
      throw this.createRenderError(
        RenderErrorType.FILE_WRITE_ERROR,
        `Output file already exists: ${config.outputPath}. Set overwrite: true to replace it.`
      );
    }

    // 验证 composition 是否存在
    try {
      const compositions = await this.getCompositions();
      const composition = compositions.find((c) => c.id === config.compositionId);
      if (!composition) {
        throw this.createRenderError(
          RenderErrorType.INVALID_CONFIG,
          `Composition not found: ${config.compositionId}`
        );
      }
    } catch (error) {
      if ((error as RenderError).type === RenderErrorType.INVALID_CONFIG) {
        throw error;
      }
      throw this.createRenderError(
        RenderErrorType.BUNDLING_FAILED,
        'Failed to validate composition',
        error
      );
    }

    return true;
  }

  /**
   * 渲染视频
   */
  async render(config: RenderConfig): Promise<RenderResult> {
    this.startTime = Date.now();

    try {
      // 验证配置
      await this.validateConfig(config);

      // 发送 bundling 阶段进度
      this.emitProgress({
        renderedFrames: 0,
        totalFrames: 0,
        percent: 0,
        timeElapsed: 0,
        timeRemaining: 0,
        fps: 0,
        stage: 'bundling' as RenderStage,
      });

      // 获取打包文件
      const bundleLocation = await this.ensureBundle();

      // 获取 composition 信息
      const compositions = await getCompositions(bundleLocation, {
        inputProps: {},
      });
      const composition = compositions.find((c) => c.id === config.compositionId);

      if (!composition) {
        throw this.createRenderError(
          RenderErrorType.INVALID_CONFIG,
          `Composition not found: ${config.compositionId}`
        );
      }

      // 发送 rendering 阶段进度
      this.emitProgress({
        renderedFrames: 0,
        totalFrames: composition.durationInFrames,
        percent: 0,
        timeElapsed: this.getElapsedTime(),
        timeRemaining: 0,
        fps: 0,
        stage: 'rendering' as RenderStage,
      });

      // 渲染视频
      await renderMedia({
        composition,
        serveUrl: bundleLocation,
        codec: config.codec || 'h264',
        outputLocation: config.outputPath,
        inputProps: {},
        imageFormat: config.imageFormat || 'jpeg',
        pixelFormat: config.pixelFormat,
        crf: config.crf,
        concurrency: config.concurrency || null,
        frameRange: config.frameRange || null,
        overwrite: config.overwrite ?? true,
        verbose: config.verbose ?? false,
        onProgress: this.createProgressHandler(composition.durationInFrames),
        onStart: this.createStartHandler(),
      });

      // 发送完成进度
      this.emitProgress({
        renderedFrames: composition.durationInFrames,
        totalFrames: composition.durationInFrames,
        percent: 100,
        timeElapsed: this.getElapsedTime(),
        timeRemaining: 0,
        fps: composition.fps,
        stage: 'completed' as RenderStage,
      });

      // 返回渲染结果
      return {
        success: true,
        outputPath: config.outputPath,
        fps: composition.fps,
        resolution: {
          width: composition.width,
          height: composition.height,
        },
      };
    } catch (error) {
      // 发送失败进度
      this.emitProgress({
        renderedFrames: 0,
        totalFrames: 0,
        percent: 0,
        timeElapsed: this.getElapsedTime(),
        timeRemaining: 0,
        fps: 0,
        stage: 'failed' as RenderStage,
      });

      // 返回错误结果
      const renderError = this.normalizeError(error);
      return {
        success: false,
        error: renderError,
      };
    }
  }

  /**
   * 确保打包文件存在
   */
  private async ensureBundle(): Promise<string> {
    if (this.bundleCache) {
      return this.bundleCache;
    }

    try {
      const bundleLocation = await bundle({
        entryPoint: path.resolve(process.cwd(), 'src/remotion/Root.tsx'),
        webpackOverride: (config) => config,
      });

      this.bundleCache = bundleLocation;
      return bundleLocation;
    } catch (error) {
      throw this.createRenderError(RenderErrorType.BUNDLING_FAILED, 'Failed to bundle project', error);
    }
  }

  /**
   * 创建进度处理器
   */
  private createProgressHandler(totalFrames: number): RenderMediaOnProgress {
    return ({ renderedFrames, encodedFrames, encodedDoneIn }) => {
      const timeElapsed = this.getElapsedTime();
      const percent = (renderedFrames / totalFrames) * 100;
      const fps = renderedFrames / (timeElapsed / 1000);
      const timeRemaining = fps > 0 ? ((totalFrames - renderedFrames) / fps) * 1000 : 0;

      let stage: RenderStage = 'rendering' as RenderStage;
      if (encodedDoneIn !== null) {
        stage = 'finalizing' as RenderStage;
      } else if (encodedFrames > 0) {
        stage = 'encoding' as RenderStage;
      }

      this.emitProgress({
        renderedFrames,
        totalFrames,
        percent,
        timeElapsed,
        timeRemaining,
        fps,
        stage,
      });
    };
  }

  /**
   * 创建开始处理器
   */
  private createStartHandler() {
    return (_data: OnStartData) => {
      // TODO: Handle different start event types if needed
      if (true) {
        this.emitProgress({
          renderedFrames: 0,
          totalFrames: 0,
          percent: 0,
          timeElapsed: this.getElapsedTime(),
          timeRemaining: 0,
          fps: 0,
          stage: 'bundling' as RenderStage,
        });
      }
    };
  }

  /**
   * 发送进度更新
   */
  private emitProgress(progress: RenderProgress): void {
    if (this.progressCallback) {
      this.progressCallback(progress);
    }
  }

  /**
   * 获取已用时间
   */
  private getElapsedTime(): number {
    return Date.now() - this.startTime;
  }

  /**
   * 创建渲染错误
   */
  private createRenderError(
    type: RenderErrorType,
    message: string,
    details?: unknown
  ): RenderError {
    return {
      type,
      message,
      details,
      stack: details instanceof Error ? details.stack : undefined,
    };
  }

  /**
   * 标准化错误对象
   */
  private normalizeError(error: unknown): RenderError {
    if (this.isRenderError(error)) {
      return error;
    }

    if (error instanceof Error) {
      // 根据错误消息判断类型
      if (error.message.includes('memory')) {
        return this.createRenderError(RenderErrorType.OUT_OF_MEMORY, error.message, error);
      }
      if (error.message.includes('timeout')) {
        return this.createRenderError(RenderErrorType.TIMEOUT, error.message, error);
      }
      if (error.message.includes('bundle')) {
        return this.createRenderError(RenderErrorType.BUNDLING_FAILED, error.message, error);
      }
      if (error.message.includes('render')) {
        return this.createRenderError(RenderErrorType.RENDERING_FAILED, error.message, error);
      }

      return this.createRenderError(RenderErrorType.UNKNOWN, error.message, error);
    }

    return this.createRenderError(RenderErrorType.UNKNOWN, 'Unknown error occurred', error);
  }

  /**
   * 类型守卫：检查是否为 RenderError
   */
  private isRenderError(error: unknown): error is RenderError {
    return (
      typeof error === 'object' &&
      error !== null &&
      'type' in error &&
      'message' in error
    );
  }

  /**
   * 清理缓存
   */
  clearCache(): void {
    this.bundleCache = null;
  }
}
