/**
 * Remotion Player 模块入口
 * 导出所有播放器相关的组件、配置和工具
 */

export { PlayerWrapper, usePlayerControls } from './PlayerWrapper';
export { LazyPlayerWrapper } from './LazyPlayerWrapper';
export type { PlayerWrapperProps } from './PlayerWrapper';

export {
  buildPlayerConfig,
  defaultPlayerConfig,
  defaultControls,
  defaultStyle,
  playerUtils,
  keyboardShortcuts,
} from './player-config';

export type {
  PlayerConfig,
  PlayerControls,
  PlayerStyle,
  PlayerEventCallbacks,
} from './player-config';
