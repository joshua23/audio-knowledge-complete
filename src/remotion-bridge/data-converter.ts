/**
 * 数据转换层模块
 * 将用户项目数据转换为Remotion可用格式
 */

import type { Chapter, VideoProject } from '../types/video.types';
import { validateChapter, validateProject, sanitizeText } from '../modules/shared/validation';

/**
 * Remotion Composition Props接口
 */
export interface RemotionCompositionProps {
  title: string;
  chapters: RemotionChapter[];
  totalDurationInFrames: number;
  fps: number;
  width: number;
  height: number;
  backgroundMusic?: string;
  logoUrl?: string;
  theme?: RemotionTheme;
}

/**
 * Remotion章节格式
 */
export interface RemotionChapter {
  id: string;
  title: string;
  content: string;
  narration: string;
  audioUrl?: string;
  startFrame: number;
  durationInFrames: number;
  endFrame: number;
  sequence: number;
}

/**
 * Remotion主题配置
 */
export interface RemotionTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily?: string;
}

/**
 * 数据转换配置选项
 */
export interface DataConverterOptions {
  fps?: number;
  width?: number;
  height?: number;
  defaultChapterDuration?: number;
  theme?: RemotionTheme;
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<DataConverterOptions> = {
  fps: 60,
  width: 1920,
  height: 1080,
  defaultChapterDuration: 10, // 默认10秒
  theme: {
    primaryColor: '#00ff41',
    secondaryColor: '#39ff14',
    backgroundColor: '#000000',
    textColor: '#ffffff',
    fontFamily: 'Inter, system-ui, sans-serif'
  }
};

/**
 * 数据转换器类
 * 负责将项目数据转换为Remotion格式
 */
export class DataConverter {
  private options: Required<DataConverterOptions>;

  constructor(options: DataConverterOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * 将VideoProject转换为RemotionCompositionProps
   * @param project - 视频项目数据
   * @returns Remotion Composition Props
   */
  toRemotionProps(project: VideoProject): RemotionCompositionProps {
    // 验证项目数据
    const validation = validateProject(project);
    if (!validation.isValid) {
      throw new Error(`Invalid project data: ${validation.errors.join('; ')}`);
    }

    // 转换章节数据
    const remotionChapters = this.toRemotionChapters(project.chapters);

    // 计算总帧数
    const totalDurationInFrames = this.calculateTotalFrames(remotionChapters);

    return {
      title: sanitizeText(project.title),
      chapters: remotionChapters,
      totalDurationInFrames,
      fps: this.options.fps,
      width: this.options.width,
      height: this.options.height,
      backgroundMusic: project.backgroundMusic,
      logoUrl: project.logoUrl,
      theme: this.options.theme
    };
  }

  /**
   * 转换章节数组为Remotion格式
   * @param chapters - 原始章节数组
   * @returns Remotion章节数组
   */
  toRemotionChapters(chapters: Chapter[]): RemotionChapter[] {
    if (!chapters || chapters.length === 0) {
      throw new Error('At least one chapter is required');
    }

    let currentFrame = 0;
    const remotionChapters: RemotionChapter[] = [];

    chapters.forEach((chapter, index) => {
      // 如果没有时长或时长无效，使用默认时长
      const duration = (chapter.duration && chapter.duration > 0)
        ? chapter.duration
        : this.options.defaultChapterDuration;

      // 创建一个临时的章节对象用于验证（使用修正后的时长）
      const chapterToValidate = { ...chapter, duration };

      // 验证单个章节
      const validation = validateChapter(chapterToValidate);
      if (!validation.isValid) {
        throw new Error(`Chapter ${index + 1} is invalid: ${validation.errors.join('; ')}`);
      }

      // 计算帧数
      const durationInFrames = Math.round(duration * this.options.fps);

      const remotionChapter: RemotionChapter = {
        id: chapter.id || `chapter-${index + 1}`,
        title: sanitizeText(chapter.title),
        content: sanitizeText(chapter.content),
        narration: sanitizeText(chapter.narration || chapter.content),
        audioUrl: chapter.audioUrl,
        startFrame: currentFrame,
        durationInFrames,
        endFrame: currentFrame + durationInFrames,
        sequence: index
      };

      remotionChapters.push(remotionChapter);
      currentFrame += durationInFrames;
    });

    return remotionChapters;
  }

  /**
   * 数据清洗和验证
   * @param data - 原始数据
   * @returns 清洗后的数据
   */
  cleanData<T extends Record<string, unknown>>(data: T): T {
    const cleaned = { ...data };

    // 递归清洗对象属性
    Object.keys(cleaned).forEach(key => {
      const value = cleaned[key];

      if (typeof value === 'string') {
        cleaned[key] = sanitizeText(value);
      } else if (Array.isArray(value)) {
        cleaned[key] = value.map(item =>
          typeof item === 'object' ? this.cleanData(item) : item
        );
      } else if (value && typeof value === 'object') {
        cleaned[key] = this.cleanData(value);
      }
    });

    return cleaned;
  }

  /**
   * 类型转换 - 将时间（秒）转换为帧数
   * @param seconds - 秒数
   * @returns 帧数
   */
  secondsToFrames(seconds: number): number {
    return Math.round(seconds * this.options.fps);
  }

  /**
   * 类型转换 - 将帧数转换为时间（秒）
   * @param frames - 帧数
   * @returns 秒数
   */
  framesToSeconds(frames: number): number {
    return frames / this.options.fps;
  }

  /**
   * 计算总帧数
   * @param chapters - Remotion章节数组
   * @returns 总帧数
   */
  private calculateTotalFrames(chapters: RemotionChapter[]): number {
    if (chapters.length === 0) return 0;

    // 返回最后一个章节的结束帧
    return chapters[chapters.length - 1].endFrame;
  }

  /**
   * 验证转换后的数据
   * @param props - Remotion Props
   * @returns 验证结果
   */
  validateRemotionProps(props: RemotionCompositionProps): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!props.title) {
      errors.push('Title is required');
    }

    if (!props.chapters || props.chapters.length === 0) {
      errors.push('At least one chapter is required');
    }

    if (props.totalDurationInFrames <= 0) {
      errors.push('Total duration must be greater than 0');
    }

    if (props.fps <= 0) {
      errors.push('FPS must be greater than 0');
    }

    if (props.width <= 0 || props.height <= 0) {
      errors.push('Width and height must be greater than 0');
    }

    // 验证章节时间轴连续性
    let expectedStartFrame = 0;
    props.chapters?.forEach((chapter, index) => {
      if (chapter.startFrame !== expectedStartFrame) {
        errors.push(`Chapter ${index + 1} has discontinuous timeline`);
      }
      expectedStartFrame = chapter.endFrame;
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * 应用默认值
   * @param data - 原始数据
   * @returns 包含默认值的数据
   */
  applyDefaults<T extends Partial<RemotionChapter>>(data: T): T & RemotionChapter {
    const defaults: Partial<RemotionChapter> = {
      startFrame: 0,
      durationInFrames: this.secondsToFrames(this.options.defaultChapterDuration),
      endFrame: this.secondsToFrames(this.options.defaultChapterDuration),
      sequence: 0
    };

    return { ...defaults, ...data } as T & RemotionChapter;
  }

  /**
   * 批量转换项目数组
   * @param projects - 项目数组
   * @returns Remotion Props数组
   */
  batchConvert(projects: VideoProject[]): RemotionCompositionProps[] {
    return projects.map(project => {
      try {
        return this.toRemotionProps(project);
      } catch (error) {
        console.error(`Failed to convert project ${project.id}:`, error);
        throw error;
      }
    });
  }

  /**
   * 获取当前配置
   * @returns 当前转换器配置
   */
  getOptions(): Required<DataConverterOptions> {
    return { ...this.options };
  }

  /**
   * 更新配置
   * @param options - 新的配置选项
   */
  updateOptions(options: Partial<DataConverterOptions>): void {
    this.options = { ...this.options, ...options };
  }
}

// 导出默认实例
export const dataConverter = new DataConverter();

// 导出工具函数
export const toRemotionProps = (project: VideoProject, options?: DataConverterOptions) => {
  const converter = new DataConverter(options);
  return converter.toRemotionProps(project);
};

export const toRemotionChapters = (chapters: Chapter[], options?: DataConverterOptions) => {
  const converter = new DataConverter(options);
  return converter.toRemotionChapters(chapters);
};