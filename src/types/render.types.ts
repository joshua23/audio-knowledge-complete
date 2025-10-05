/**
 * 渲染相关类型定义
 */

export interface RenderConfig {
  // 项目信息
  projectId: string;
  compositionId: string;

  // 输出设置
  outputPath: string;
  codec: 'h264' | 'h265' | 'vp9' | 'prores';
  pixelFormat?: 'yuv420p' | 'yuv444p';

  // 质量设置
  crf?: number;              // 0-51, 越小质量越高 (h264/h265)
  quality?: number;          // 0-100 (通用质量参数)

  // 性能设置
  concurrency?: number;      // 并发帧数，默认使用系统 CPU 核心数
  frameRange?: [number, number] | null; // 渲染帧范围

  // 其他选项
  overwrite?: boolean;       // 是否覆盖已存在文件
  verbose?: boolean;         // 详细日志
  imageFormat?: 'jpeg' | 'png'; // 中间帧格式
}

export interface RenderProgress {
  renderedFrames: number;
  totalFrames: number;
  percent: number;
  timeElapsed: number;
  timeRemaining: number;
  fps: number;
  stage: RenderStage;
}

export enum RenderStage {
  BUNDLING = 'bundling',      // 打包中
  RENDERING = 'rendering',     // 渲染中
  ENCODING = 'encoding',       // 编码中
  FINALIZING = 'finalizing',   // 最终处理
  COMPLETED = 'completed',     // 完成
  FAILED = 'failed'            // 失败
}

export interface RenderResult {
  success: boolean;
  outputPath?: string;
  size?: number;              // 文件大小（字节）
  duration?: number;          // 视频时长（秒）
  fps?: number;
  resolution?: {
    width: number;
    height: number;
  };
  error?: RenderError;
}

export interface RenderError {
  type: RenderErrorType;
  message: string;
  details?: any;
  stack?: string;
}

export enum RenderErrorType {
  INVALID_CONFIG = 'invalid_config',
  BUNDLING_FAILED = 'bundling_failed',
  RENDERING_FAILED = 'rendering_failed',
  OUT_OF_MEMORY = 'out_of_memory',
  TIMEOUT = 'timeout',
  FILE_WRITE_ERROR = 'file_write_error',
  UNKNOWN = 'unknown'
}

export interface RenderTask {
  id: string;
  config: RenderConfig;
  status: RenderTaskStatus;
  progress: RenderProgress | null;
  result: RenderResult | null;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export enum RenderTaskStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface OutputFile {
  id: string;
  path: string;
  fileName: string;
  size: number;
  duration: number;
  resolution: { width: number; height: number };
  codec: string;
  createdAt: Date;
  projectId: string;
  projectName: string;
}

export interface RenderPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<RenderConfig>;
}
