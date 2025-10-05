/**
 * Stores 模块入口
 * 导出所有状态管理相关的stores和工具
 */

// Project Store
export {
  useProjectStore,
  projectSelectors,
} from './project-store';

export type {
  ProjectState,
  ProjectActions,
} from './project-store';

// Player Store
export {
  usePlayerStore,
  playerSelectors,
  usePlayerKeyboardShortcuts,
  PlaybackState,
} from './player-store';

export type {
  PlayerState,
  PlayerActions,
} from './player-store';

// Render Store
export {
  useRenderStore,
  useIsRendering,
  useCurrentProgress,
  useRenderHistory,
  useRenderConfig,
  useQueuedTasks,
  useRunningTasks,
  useQueueStats,
  useMaxConcurrent,
  useOutputManager,
} from './render-store';
