/**
 * Props构建器模块
 * 负责构建Remotion Composition的完整Props
 */

import type { VideoProject } from '../types/video.types';
import type { RemotionCompositionProps, RemotionChapter, RemotionTheme } from './data-converter';
import { DataConverter } from './data-converter';
import { colors, typography, spacing } from '../remotion/design/theme';

/**
 * Props构建配置
 */
export interface PropsBuilderConfig {
  // 视频配置
  fps?: number;
  width?: number;
  height?: number;

  // 主题配置
  useDefaultTheme?: boolean;
  customTheme?: RemotionTheme;

  // 音频配置
  backgroundMusicVolume?: number;
  narrationVolume?: number;
  fadeInDuration?: number;
  fadeOutDuration?: number;

  // 字幕配置
  includeSubtitles?: boolean;
  subtitleStyle?: SubtitleStyle;

  // Logo配置
  logoPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  logoOpacity?: number;
  logoScale?: number;
}

/**
 * 字幕样式配置
 */
export interface SubtitleStyle {
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  padding?: number;
  position?: 'top' | 'center' | 'bottom';
}

/**
 * 完整的Remotion Props（包含所有配置）
 */
export interface CompleteRemotionProps extends RemotionCompositionProps {
  // 音频配置
  audioConfig: {
    backgroundMusicVolume: number;
    narrationVolume: number;
    fadeInDuration: number;
    fadeOutDuration: number;
  };

  // 字幕配置
  subtitleConfig?: {
    enabled: boolean;
    style: SubtitleStyle;
  };

  // Logo配置
  logoConfig?: {
    url: string;
    position: string;
    opacity: number;
    scale: number;
  };

  // 动画配置
  animationConfig: {
    transitionDuration: number;
    springConfig: {
      damping: number;
      stiffness: number;
      mass: number;
    };
  };

  // 元数据
  metadata: {
    createdAt: string;
    updatedAt: string;
    version: string;
    projectId: string;
  };
}

/**
 * 默认配置值
 */
const DEFAULT_CONFIG: Required<PropsBuilderConfig> = {
  // 视频配置
  fps: 60,
  width: 1920,
  height: 1080,

  // 主题配置
  useDefaultTheme: true,
  customTheme: {
    primaryColor: colors.primary.neonGreen,
    secondaryColor: colors.primary.electricGreen,
    backgroundColor: colors.neutral.black,
    textColor: colors.neutral.white,
    fontFamily: typography.body.fontFamily
  },

  // 音频配置
  backgroundMusicVolume: 0.2,
  narrationVolume: 1.0,
  fadeInDuration: 1.0, // 秒
  fadeOutDuration: 1.0, // 秒

  // 字幕配置
  includeSubtitles: true,
  subtitleStyle: {
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    color: colors.neutral.white,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: spacing.sm,
    position: 'bottom'
  },

  // Logo配置
  logoPosition: 'bottom-right',
  logoOpacity: 0.8,
  logoScale: 1.0
};

/**
 * Props构建器类
 */
export class PropsBuilder {
  private config: Required<PropsBuilderConfig>;
  private dataConverter: DataConverter;

  constructor(config: PropsBuilderConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.dataConverter = new DataConverter({
      fps: this.config.fps,
      width: this.config.width,
      height: this.config.height,
      theme: this.config.useDefaultTheme ? this.getDefaultTheme() : this.config.customTheme
    });
  }

  /**
   * 构建完整的Remotion Props
   * @param project - 视频项目
   * @returns 完整的Remotion Props
   */
  build(project: VideoProject): CompleteRemotionProps {
    // 使用DataConverter转换基础数据
    const baseProps = this.dataConverter.toRemotionProps(project);

    // 组装完整的Props
    const completeProps: CompleteRemotionProps = {
      ...baseProps,

      // 应用主题
      theme: this.applyTheme(baseProps.theme),

      // 音频配置
      audioConfig: {
        backgroundMusicVolume: this.config.backgroundMusicVolume,
        narrationVolume: this.config.narrationVolume,
        fadeInDuration: this.config.fadeInDuration,
        fadeOutDuration: this.config.fadeOutDuration
      },

      // 字幕配置（如果启用）
      ...(this.config.includeSubtitles && {
        subtitleConfig: {
          enabled: true,
          style: this.config.subtitleStyle
        }
      }),

      // Logo配置（如果有）
      ...(project.logoUrl && {
        logoConfig: {
          url: project.logoUrl,
          position: this.config.logoPosition,
          opacity: this.config.logoOpacity,
          scale: this.config.logoScale
        }
      }),

      // 动画配置
      animationConfig: {
        transitionDuration: 0.5, // 秒
        springConfig: {
          damping: 26,
          stiffness: 170,
          mass: 1
        }
      },

      // 元数据
      metadata: {
        createdAt: project.createdAt?.toISOString() || new Date().toISOString(),
        updatedAt: project.updatedAt?.toISOString() || new Date().toISOString(),
        version: '1.0.0',
        projectId: project.id
      }
    };

    // 添加默认值到章节
    completeProps.chapters = this.enrichChapters(completeProps.chapters);

    return completeProps;
  }

  /**
   * 组装所有必需的props
   * @param project - 项目数据
   * @param additionalProps - 额外的props
   * @returns 组装后的props
   */
  assemble(project: VideoProject, additionalProps?: Record<string, unknown>): CompleteRemotionProps {
    const props = this.build(project);

    // 合并额外的props
    if (additionalProps) {
      Object.assign(props, additionalProps);
    }

    // 验证最终的props
    const validation = this.validateProps(props);
    if (!validation.isValid) {
      console.warn('Props validation warnings:', validation.warnings);
    }

    return props;
  }

  /**
   * 添加默认值
   * @param props - 原始props
   * @returns 包含默认值的props
   */
  addDefaults(props: Partial<CompleteRemotionProps>): CompleteRemotionProps {
    const defaults: Partial<CompleteRemotionProps> = {
      fps: this.config.fps,
      width: this.config.width,
      height: this.config.height,
      chapters: [],
      totalDurationInFrames: 0,
      theme: this.getDefaultTheme(),
      audioConfig: {
        backgroundMusicVolume: this.config.backgroundMusicVolume,
        narrationVolume: this.config.narrationVolume,
        fadeInDuration: this.config.fadeInDuration,
        fadeOutDuration: this.config.fadeOutDuration
      },
      animationConfig: {
        transitionDuration: 0.5,
        springConfig: {
          damping: 26,
          stiffness: 170,
          mass: 1
        }
      },
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: '1.0.0',
        projectId: 'unknown'
      }
    };

    return { ...defaults, ...props } as CompleteRemotionProps;
  }

  /**
   * 配置主题和样式
   * @param customTheme - 自定义主题
   * @returns 应用后的主题
   */
  private applyTheme(customTheme?: RemotionTheme): RemotionTheme {
    if (this.config.useDefaultTheme) {
      return this.getDefaultTheme();
    }

    return customTheme || this.config.customTheme;
  }

  /**
   * 获取默认主题（基于design/theme.ts）
   * @returns 默认主题配置
   */
  private getDefaultTheme(): RemotionTheme {
    return {
      primaryColor: colors.primary.neonGreen,
      secondaryColor: colors.primary.electricGreen,
      backgroundColor: colors.neutral.black,
      textColor: colors.neutral.white,
      fontFamily: typography.body.fontFamily
    };
  }

  /**
   * 丰富章节数据（添加额外信息）
   * @param chapters - 章节数组
   * @returns 丰富后的章节数组
   */
  private enrichChapters(chapters: RemotionChapter[]): RemotionChapter[] {
    return chapters.map((chapter, index) => ({
      ...chapter,
      // 确保每个章节都有唯一ID
      id: chapter.id || `chapter-${index + 1}`,
      // 确保有序列号
      sequence: chapter.sequence ?? index
    }));
  }

  /**
   * 验证Props的完整性
   * @param props - 要验证的props
   * @returns 验证结果
   */
  private validateProps(props: CompleteRemotionProps): {
    isValid: boolean;
    warnings: string[]
  } {
    const warnings: string[] = [];

    // 检查必需字段
    if (!props.title) {
      warnings.push('Missing title');
    }

    if (!props.chapters || props.chapters.length === 0) {
      warnings.push('No chapters defined');
    }

    // 检查音频文件
    props.chapters?.forEach((chapter, index) => {
      if (!chapter.audioUrl && chapter.narration) {
        warnings.push(`Chapter ${index + 1} has narration but no audio file`);
      }
    });

    // 检查时间轴
    if (props.totalDurationInFrames <= 0) {
      warnings.push('Total duration is 0 or negative');
    }

    // 检查分辨率
    if (props.width < 640 || props.height < 480) {
      warnings.push('Resolution is too low (minimum 640x480)');
    }

    return {
      isValid: warnings.length === 0,
      warnings
    };
  }

  /**
   * 创建预览Props（简化版）
   * @param project - 项目数据
   * @returns 预览用的Props
   */
  buildPreviewProps(project: VideoProject): Partial<CompleteRemotionProps> {
    const fullProps = this.build(project);

    // 返回简化版本（用于快速预览）
    return {
      title: fullProps.title,
      chapters: fullProps.chapters.slice(0, 3), // 只取前3个章节
      totalDurationInFrames: fullProps.chapters
        .slice(0, 3)
        .reduce((sum, ch) => sum + ch.durationInFrames, 0),
      fps: fullProps.fps,
      width: Math.floor(fullProps.width / 2), // 降低分辨率
      height: Math.floor(fullProps.height / 2),
      theme: fullProps.theme,
      audioConfig: {
        ...fullProps.audioConfig,
        backgroundMusicVolume: 0 // 预览时静音背景音乐
      }
    };
  }

  /**
   * 批量构建Props
   * @param projects - 项目数组
   * @returns Props数组
   */
  batchBuild(projects: VideoProject[]): CompleteRemotionProps[] {
    return projects.map(project => this.build(project));
  }

  /**
   * 获取当前配置
   * @returns 当前构建器配置
   */
  getConfig(): Required<PropsBuilderConfig> {
    return { ...this.config };
  }

  /**
   * 更新配置
   * @param config - 新配置
   */
  updateConfig(config: Partial<PropsBuilderConfig>): void {
    this.config = { ...this.config, ...config };

    // 更新DataConverter的配置
    this.dataConverter.updateOptions({
      fps: this.config.fps,
      width: this.config.width,
      height: this.config.height,
      theme: this.config.useDefaultTheme ? this.getDefaultTheme() : this.config.customTheme
    });
  }

  /**
   * 克隆Props（深拷贝）
   * @param props - 原始Props
   * @returns 克隆的Props
   */
  static cloneProps(props: CompleteRemotionProps): CompleteRemotionProps {
    return JSON.parse(JSON.stringify(props));
  }

  /**
   * 合并两个Props
   * @param props1 - 第一个Props
   * @param props2 - 第二个Props
   * @returns 合并后的Props
   */
  static mergeProps(
    props1: Partial<CompleteRemotionProps>,
    props2: Partial<CompleteRemotionProps>
  ): CompleteRemotionProps {
    const builder = new PropsBuilder();
    return builder.addDefaults({ ...props1, ...props2 });
  }
}

// 导出默认实例
export const propsBuilder = new PropsBuilder();

// 导出便捷函数
export const buildProps = (project: VideoProject, config?: PropsBuilderConfig) => {
  const builder = new PropsBuilder(config);
  return builder.build(project);
};

export const buildPreviewProps = (project: VideoProject, config?: PropsBuilderConfig) => {
  const builder = new PropsBuilder(config);
  return builder.buildPreviewProps(project);
};