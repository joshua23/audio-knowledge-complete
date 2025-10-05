/**
 * 动态场景组件常量配置
 */

/**
 * DynamicComposition 默认配置
 */
export const DEFAULT_COMPOSITION_CONFIG = {
  fps: 60,
  width: 1920,
  height: 1080,
  showLogo: true,
  enableBackgroundMusic: true,
};

/**
 * DynamicChapter 预设配置
 */
export const CHAPTER_PRESETS = {
  opening: {
    animationStyle: 'scale' as const,
    showSubtitles: false,
  },
  content: {
    animationStyle: 'fade' as const,
    showSubtitles: true,
  },
  ending: {
    animationStyle: 'stagger' as const,
    showSubtitles: false,
  },
};