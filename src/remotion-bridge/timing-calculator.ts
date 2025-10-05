/**
 * 时间轴计算模块
 * 负责计算视频时间轴和帧数
 */

import type { Chapter } from '../types/video.types';
import type { RemotionChapter } from './data-converter';

/**
 * 帧时间信息
 */
export interface FrameTiming {
  chapterId: string;
  chapterIndex: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  startTime: number; // 秒
  endTime: number; // 秒
  duration: number; // 秒
}

/**
 * 时间轴信息
 */
export interface Timeline {
  chapters: FrameTiming[];
  totalFrames: number;
  totalDuration: number; // 秒
  fps: number;
  isValid: boolean;
  gaps: TimelineGap[];
  overlaps: TimelineOverlap[];
}

/**
 * 时间轴间隙
 */
export interface TimelineGap {
  afterChapterIndex: number;
  startFrame: number;
  endFrame: number;
  gapFrames: number;
  gapDuration: number; // 秒
}

/**
 * 时间轴重叠
 */
export interface TimelineOverlap {
  chapter1Index: number;
  chapter2Index: number;
  overlapStartFrame: number;
  overlapEndFrame: number;
  overlapFrames: number;
  overlapDuration: number; // 秒
}

/**
 * 时间计算配置
 */
export interface TimingConfig {
  fps: number;
  defaultChapterDuration: number; // 秒
  minChapterDuration: number; // 秒
  maxChapterDuration: number; // 秒
  transitionDuration: number; // 秒，章节间过渡时间
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: TimingConfig = {
  fps: 60,
  defaultChapterDuration: 10,
  minChapterDuration: 1,
  maxChapterDuration: 600, // 10分钟
  transitionDuration: 0
};

/**
 * 时间轴计算器类
 */
export class TimingCalculator {
  private config: TimingConfig;

  constructor(config: Partial<TimingConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 计算总帧数
   * @param chapters - 章节数组
   * @returns 总帧数
   */
  calculateTotalFrames(chapters: Chapter[]): number {
    if (!chapters || chapters.length === 0) {
      return 0;
    }

    const totalDuration = chapters.reduce((sum, chapter) => {
      const duration = this.getChapterDuration(chapter);
      return sum + duration;
    }, 0);

    // 添加过渡时间
    const transitionFrames = this.config.transitionDuration * this.config.fps * (chapters.length - 1);

    return Math.round(totalDuration * this.config.fps + transitionFrames);
  }

  /**
   * 计算每个章节的起始帧和时长
   * @param chapters - 章节数组
   * @returns 帧时间信息数组
   */
  calculateFrameTimings(chapters: Chapter[]): FrameTiming[] {
    if (!chapters || chapters.length === 0) {
      return [];
    }

    let currentFrame = 0;
    const timings: FrameTiming[] = [];

    chapters.forEach((chapter, index) => {
      const duration = this.getChapterDuration(chapter);
      const durationInFrames = Math.round(duration * this.config.fps);

      const timing: FrameTiming = {
        chapterId: chapter.id || `chapter-${index + 1}`,
        chapterIndex: index,
        startFrame: currentFrame,
        endFrame: currentFrame + durationInFrames,
        durationInFrames,
        startTime: currentFrame / this.config.fps,
        endTime: (currentFrame + durationInFrames) / this.config.fps,
        duration
      };

      timings.push(timing);

      // 更新当前帧（添加过渡时间）
      currentFrame += durationInFrames;
      if (index < chapters.length - 1) {
        currentFrame += Math.round(this.config.transitionDuration * this.config.fps);
      }
    });

    return timings;
  }

  /**
   * 验证时间轴连续性
   * @param timings - 帧时间信息数组
   * @returns 时间轴验证结果
   */
  validateTimeline(timings: FrameTiming[]): Timeline {
    const gaps: TimelineGap[] = [];
    const overlaps: TimelineOverlap[] = [];

    // 检查每对相邻章节
    for (let i = 0; i < timings.length - 1; i++) {
      const current = timings[i];
      const next = timings[i + 1];

      // 检查间隙
      if (next.startFrame > current.endFrame) {
        gaps.push({
          afterChapterIndex: i,
          startFrame: current.endFrame,
          endFrame: next.startFrame,
          gapFrames: next.startFrame - current.endFrame,
          gapDuration: (next.startFrame - current.endFrame) / this.config.fps
        });
      }

      // 检查重叠
      if (next.startFrame < current.endFrame) {
        overlaps.push({
          chapter1Index: i,
          chapter2Index: i + 1,
          overlapStartFrame: next.startFrame,
          overlapEndFrame: Math.min(current.endFrame, next.endFrame),
          overlapFrames: Math.min(current.endFrame, next.endFrame) - next.startFrame,
          overlapDuration: (Math.min(current.endFrame, next.endFrame) - next.startFrame) / this.config.fps
        });
      }
    }

    const totalFrames = timings.length > 0
      ? timings[timings.length - 1].endFrame
      : 0;

    return {
      chapters: timings,
      totalFrames,
      totalDuration: totalFrames / this.config.fps,
      fps: this.config.fps,
      isValid: gaps.length === 0 && overlaps.length === 0,
      gaps,
      overlaps
    };
  }

  /**
   * 将秒转换为帧数
   * @param seconds - 秒数
   * @returns 帧数
   */
  secondsToFrames(seconds: number): number {
    return Math.round(seconds * this.config.fps);
  }

  /**
   * 将帧数转换为秒
   * @param frames - 帧数
   * @returns 秒数
   */
  framesToSeconds(frames: number): number {
    return frames / this.config.fps;
  }

  /**
   * 计算时间码（格式：HH:MM:SS:FF）
   * @param frame - 帧数
   * @returns 时间码字符串
   */
  frameToTimecode(frame: number): string {
    const totalSeconds = Math.floor(frame / this.config.fps);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const frames = frame % this.config.fps;

    return [
      hours.toString().padStart(2, '0'),
      minutes.toString().padStart(2, '0'),
      seconds.toString().padStart(2, '0'),
      frames.toString().padStart(2, '0')
    ].join(':');
  }

  /**
   * 解析时间码为帧数
   * @param timecode - 时间码字符串（格式：HH:MM:SS:FF）
   * @returns 帧数
   */
  timecodeToFrame(timecode: string): number {
    const parts = timecode.split(':').map(p => parseInt(p, 10) || 0);

    if (parts.length !== 4) {
      throw new Error('Invalid timecode format. Expected HH:MM:SS:FF');
    }

    const [hours, minutes, seconds, frames] = parts;
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;

    return totalSeconds * this.config.fps + frames;
  }

  /**
   * 优化章节时长（确保在合理范围内）
   * @param chapters - 章节数组
   * @returns 优化后的章节数组
   */
  optimizeChapterDurations(chapters: Chapter[]): Chapter[] {
    return chapters.map(chapter => {
      const originalDuration = chapter.duration || this.config.defaultChapterDuration;
      const optimizedDuration = Math.max(
        this.config.minChapterDuration,
        Math.min(this.config.maxChapterDuration, originalDuration)
      );

      if (originalDuration !== optimizedDuration) {
        console.warn(
          `Chapter "${chapter.title}" duration adjusted from ${originalDuration}s to ${optimizedDuration}s`
        );
      }

      return {
        ...chapter,
        duration: optimizedDuration
      };
    });
  }

  /**
   * 创建均匀分布的时间轴
   * @param chapterCount - 章节数量
   * @param totalDuration - 总时长（秒）
   * @returns 帧时间信息数组
   */
  createUniformTimeline(chapterCount: number, totalDuration: number): FrameTiming[] {
    if (chapterCount <= 0 || totalDuration <= 0) {
      return [];
    }

    const chapterDuration = totalDuration / chapterCount;
    const chapterFrames = Math.round(chapterDuration * this.config.fps);
    const timings: FrameTiming[] = [];

    for (let i = 0; i < chapterCount; i++) {
      const startFrame = i * chapterFrames;
      timings.push({
        chapterId: `chapter-${i + 1}`,
        chapterIndex: i,
        startFrame,
        endFrame: startFrame + chapterFrames,
        durationInFrames: chapterFrames,
        startTime: startFrame / this.config.fps,
        endTime: (startFrame + chapterFrames) / this.config.fps,
        duration: chapterDuration
      });
    }

    return timings;
  }

  /**
   * 调整时间轴以消除间隙
   * @param timings - 原始时间轴
   * @returns 调整后的时间轴
   */
  adjustTimelineGaps(timings: FrameTiming[]): FrameTiming[] {
    if (timings.length <= 1) {
      return timings;
    }

    const adjusted: FrameTiming[] = [];
    let currentFrame = 0;

    timings.forEach((timing) => {
      const adjustedTiming: FrameTiming = {
        ...timing,
        startFrame: currentFrame,
        endFrame: currentFrame + timing.durationInFrames,
        startTime: currentFrame / this.config.fps,
        endTime: (currentFrame + timing.durationInFrames) / this.config.fps
      };

      adjusted.push(adjustedTiming);
      currentFrame = adjustedTiming.endFrame;
    });

    return adjusted;
  }

  /**
   * 从Remotion章节计算时间轴
   * @param chapters - Remotion章节数组
   * @returns 时间轴信息
   */
  fromRemotionChapters(chapters: RemotionChapter[]): Timeline {
    const timings: FrameTiming[] = chapters.map((chapter, index) => ({
      chapterId: chapter.id,
      chapterIndex: index,
      startFrame: chapter.startFrame,
      endFrame: chapter.endFrame,
      durationInFrames: chapter.durationInFrames,
      startTime: chapter.startFrame / this.config.fps,
      endTime: chapter.endFrame / this.config.fps,
      duration: chapter.durationInFrames / this.config.fps
    }));

    return this.validateTimeline(timings);
  }

  /**
   * 获取章节时长（带验证和默认值）
   * @param chapter - 章节
   * @returns 时长（秒）
   */
  private getChapterDuration(chapter: Chapter): number {
    const duration = chapter.duration || this.config.defaultChapterDuration;

    // 验证时长范围
    if (duration < this.config.minChapterDuration) {
      console.warn(`Chapter duration ${duration}s is below minimum ${this.config.minChapterDuration}s`);
      return this.config.minChapterDuration;
    }

    if (duration > this.config.maxChapterDuration) {
      console.warn(`Chapter duration ${duration}s exceeds maximum ${this.config.maxChapterDuration}s`);
      return this.config.maxChapterDuration;
    }

    return duration;
  }

  /**
   * 计算播放进度
   * @param currentFrame - 当前帧
   * @param totalFrames - 总帧数
   * @returns 进度百分比（0-100）
   */
  calculateProgress(currentFrame: number, totalFrames: number): number {
    if (totalFrames <= 0) return 0;
    return Math.min(100, Math.max(0, (currentFrame / totalFrames) * 100));
  }

  /**
   * 查找当前帧所在的章节
   * @param frame - 帧数
   * @param timings - 时间轴
   * @returns 章节索引，如果不在任何章节中返回-1
   */
  findChapterAtFrame(frame: number, timings: FrameTiming[]): number {
    for (let i = 0; i < timings.length; i++) {
      if (frame >= timings[i].startFrame && frame < timings[i].endFrame) {
        return i;
      }
    }
    return -1;
  }

  /**
   * 获取配置
   * @returns 当前配置
   */
  getConfig(): TimingConfig {
    return { ...this.config };
  }

  /**
   * 更新配置
   * @param config - 新配置
   */
  updateConfig(config: Partial<TimingConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

// 导出默认实例
export const timingCalculator = new TimingCalculator();

// 导出便捷函数
export const calculateTotalFrames = (chapters: Chapter[], fps = 60) => {
  const calculator = new TimingCalculator({ fps });
  return calculator.calculateTotalFrames(chapters);
};

export const calculateFrameTimings = (chapters: Chapter[], fps = 60) => {
  const calculator = new TimingCalculator({ fps });
  return calculator.calculateFrameTimings(chapters);
};

export const validateTimeline = (timings: FrameTiming[], fps = 60) => {
  const calculator = new TimingCalculator({ fps });
  return calculator.validateTimeline(timings);
};