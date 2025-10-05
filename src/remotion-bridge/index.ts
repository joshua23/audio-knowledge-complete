/**
 * Remotion Bridge 模块
 * 提供用户项目数据与Remotion之间的桥接功能
 */

// 数据转换器
export {
  DataConverter,
  dataConverter,
  toRemotionProps,
  toRemotionChapters,
  type RemotionCompositionProps,
  type RemotionChapter,
  type RemotionTheme,
  type DataConverterOptions
} from './data-converter';

// Props构建器
export {
  PropsBuilder,
  propsBuilder,
  buildProps,
  buildPreviewProps,
  type PropsBuilderConfig,
  type CompleteRemotionProps,
  type SubtitleStyle
} from './props-builder';

// 时间计算器
export {
  TimingCalculator,
  timingCalculator,
  calculateTotalFrames,
  calculateFrameTimings,
  validateTimeline,
  type FrameTiming,
  type Timeline,
  type TimelineGap,
  type TimelineOverlap,
  type TimingConfig
} from './timing-calculator';

/**
 * 快速开始示例：
 *
 * ```typescript
 * import { buildProps } from '@/remotion-bridge';
 * import type { VideoProject } from '@/types/video.types';
 *
 * // 1. 准备项目数据
 * const project: VideoProject = {
 *   id: 'my-project',
 *   title: 'My Video',
 *   chapters: [
 *     { id: 'ch1', title: 'Intro', content: 'Welcome', duration: 5, narration: 'Welcome text' }
 *   ],
 *   totalDuration: 5,
 *   status: 'ready'
 * };
 *
 * // 2. 构建Remotion Props
 * const props = buildProps(project, {
 *   fps: 60,
 *   width: 1920,
 *   height: 1080
 * });
 *
 * // 3. 使用Props渲染视频
 * // <VideoComposition {...props} />
 * ```
 */