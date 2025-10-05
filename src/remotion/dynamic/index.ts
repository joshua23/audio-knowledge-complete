/**
 * Dynamic Scene Components 模块入口
 * 导出所有动态场景组件和相关类型
 */

// 导出核心组件
export { DynamicComposition } from './DynamicComposition';
export { DynamicChapter } from './DynamicChapter';
export { SceneFactory } from './SceneFactory';

// 导出常量配置
export { DEFAULT_COMPOSITION_CONFIG, CHAPTER_PRESETS } from './constants';

// 导出类型定义
export type { DynamicCompositionProps } from './DynamicComposition';
export type { DynamicChapterProps } from './DynamicChapter';
export type { SceneTemplateType, SceneConfig } from './SceneFactory';

// 从 remotion-bridge 重新导出常用类型，方便使用
export type {
  RemotionCompositionProps,
  RemotionChapter,
  RemotionTheme,
} from '../../remotion-bridge';

/**
 * 快速使用示例
 *
 * ```typescript
 * import { DynamicComposition } from '@/remotion/dynamic';
 * import { buildProps } from '@/remotion-bridge';
 *
 * // 准备项目数据
 * const project = {
 *   id: 'my-video',
 *   title: 'My Awesome Video',
 *   chapters: [
 *     { title: 'Introduction', content: 'Welcome!', duration: 5 }
 *   ]
 * };
 *
 * // 构建Props并渲染
 * const props = buildProps(project);
 * <DynamicComposition {...props} />
 * ```
 */

/**
 * 场景模板使用示例
 *
 * ```typescript
 * import { SceneFactory } from '@/remotion/dynamic';
 *
 * // 自动推断场景类型
 * const sceneType = SceneFactory.inferSceneType(chapter);
 *
 * // 创建场景
 * const scene = SceneFactory.createScene({
 *   type: sceneType,
 *   chapter: chapter,
 *   theme: customTheme
 * });
 * ```
 */