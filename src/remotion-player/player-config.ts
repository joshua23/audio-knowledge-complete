/**
 * Remotion Player 配置模块
 * 提供播放器的默认配置和配置构建函数
 */

import type { PlayerRef } from '@remotion/player';

/**
 * 播放器控制配置
 */
export interface PlayerControls {
  showPlaybackRateControl?: boolean;
  showVolumeControl?: boolean;
  showTimeDisplay?: boolean;
  showFullscreenButton?: boolean;
  showProgressBar?: boolean;
}

/**
 * 播放器样式配置
 */
export interface PlayerStyle {
  width?: number | string;
  height?: number | string;
  backgroundColor?: string;
  borderRadius?: number;
  boxShadow?: string;
}

/**
 * 播放器配置接口
 */
export interface PlayerConfig {
  compositionId: string;
  fps: number;
  durationInFrames: number;
  controls: PlayerControls;
  style: PlayerStyle;
  loop?: boolean;
  autoPlay?: boolean;
  clickToPlay?: boolean;
  doubleClickToFullscreen?: boolean;
  spaceKeyToPlayOrPause?: boolean;
  moveToBeginningWhenEnded?: boolean;
  allowFullscreen?: boolean;
  playbackRate?: number;
  initiallyMuted?: boolean;
  initialVolume?: number;
}

/**
 * 默认播放器控制配置
 */
export const defaultControls: PlayerControls = {
  showPlaybackRateControl: true,
  showVolumeControl: true,
  showTimeDisplay: true,
  showFullscreenButton: true,
  showProgressBar: true,
};

/**
 * 默认播放器样式配置
 */
export const defaultStyle: PlayerStyle = {
  width: '100%',
  height: 'auto',
  backgroundColor: '#000000',
  borderRadius: 8,
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
};

/**
 * 默认播放器配置
 */
export const defaultPlayerConfig: Omit<PlayerConfig, 'compositionId' | 'fps' | 'durationInFrames'> = {
  controls: defaultControls,
  style: defaultStyle,
  loop: false,
  autoPlay: false,
  clickToPlay: true,
  doubleClickToFullscreen: true,
  spaceKeyToPlayOrPause: true,
  moveToBeginningWhenEnded: true,
  allowFullscreen: true,
  playbackRate: 1,
  initiallyMuted: false,
  initialVolume: 0.7,
};

/**
 * 构建播放器配置
 */
export function buildPlayerConfig(
  compositionId: string,
  fps: number,
  durationInFrames: number,
  customConfig?: Partial<PlayerConfig>
): PlayerConfig {
  return {
    compositionId,
    fps,
    durationInFrames,
    ...defaultPlayerConfig,
    ...customConfig,
    controls: {
      ...defaultControls,
      ...customConfig?.controls,
    },
    style: {
      ...defaultStyle,
      ...customConfig?.style,
    },
  };
}

/**
 * 播放器工具函数
 */
export const playerUtils = {
  /**
   * 播放视频
   */
  play: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.play();
  },

  /**
   * 暂停视频
   */
  pause: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.pause();
  },

  /**
   * 切换播放/暂停状态
   */
  toggle: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.toggle();
  },

  /**
   * 跳转到指定帧
   */
  seekToFrame: (playerRef: React.RefObject<PlayerRef>, frame: number) => {
    playerRef.current?.seekTo(frame);
  },

  /**
   * 跳转到指定时间（秒）
   */
  seekToTime: (playerRef: React.RefObject<PlayerRef>, timeInSeconds: number, fps: number) => {
    const frame = Math.floor(timeInSeconds * fps);
    playerRef.current?.seekTo(frame);
  },

  /**
   * 设置播放速率
   */
  setPlaybackRate: (playerRef: React.RefObject<PlayerRef>, rate: number) => {
    if (rate <= 0) {
      throw new Error('Playback rate must be greater than 0');
    }
    playerRef.current?.setPlaybackRate(rate);
  },

  /**
   * 设置音量（0-1）
   */
  setVolume: (playerRef: React.RefObject<PlayerRef>, volume: number) => {
    if (volume < 0 || volume > 1) {
      throw new Error('Volume must be between 0 and 1');
    }
    playerRef.current?.setVolume(volume);
  },

  /**
   * 静音/取消静音
   */
  mute: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.mute();
  },

  unmute: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.unmute();
  },

  /**
   * 获取当前帧
   */
  getCurrentFrame: (playerRef: React.RefObject<PlayerRef>): number | null => {
    return playerRef.current?.getCurrentFrame() ?? null;
  },

  /**
   * 获取当前时间（秒）
   */
  getCurrentTime: (playerRef: React.RefObject<PlayerRef>, fps: number): number | null => {
    const frame = playerRef.current?.getCurrentFrame();
    return frame !== undefined ? frame / fps : null;
  },

  /**
   * 是否正在播放
   */
  isPlaying: (playerRef: React.RefObject<PlayerRef>): boolean => {
    return playerRef.current?.isPlaying() ?? false;
  },

  /**
   * 是否静音
   */
  isMuted: (playerRef: React.RefObject<PlayerRef>): boolean => {
    return playerRef.current?.isMuted() ?? false;
  },

  /**
   * 获取音量
   */
  getVolume: (playerRef: React.RefObject<PlayerRef>): number | null => {
    return playerRef.current?.getVolume() ?? null;
  },

  /**
   * 进入全屏
   */
  requestFullscreen: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.requestFullscreen();
  },

  /**
   * 退出全屏
   */
  exitFullscreen: (playerRef: React.RefObject<PlayerRef>) => {
    playerRef.current?.exitFullscreen();
  },

  /**
   * 是否全屏
   */
  isFullscreen: (playerRef: React.RefObject<PlayerRef>): boolean => {
    return playerRef.current?.isFullscreen() ?? false;
  },
};

/**
 * 播放器键盘快捷键配置
 */
export const keyboardShortcuts = {
  SPACE: 'Space',           // 播放/暂停
  K: 'k',                   // 播放/暂停（备选）
  LEFT_ARROW: 'ArrowLeft',  // 后退5秒
  RIGHT_ARROW: 'ArrowRight', // 前进5秒
  J: 'j',                   // 后退10秒
  L: 'l',                   // 前进10秒
  M: 'm',                   // 静音/取消静音
  F: 'f',                   // 全屏
  UP_ARROW: 'ArrowUp',      // 增加音量
  DOWN_ARROW: 'ArrowDown',  // 减少音量
  DIGIT_0: '0',             // 跳到开始
  DIGIT_1: '1',             // 跳到10%
  DIGIT_2: '2',             // 跳到20%
  DIGIT_3: '3',             // 跳到30%
  DIGIT_4: '4',             // 跳到40%
  DIGIT_5: '5',             // 跳到50%
  DIGIT_6: '6',             // 跳到60%
  DIGIT_7: '7',             // 跳到70%
  DIGIT_8: '8',             // 跳到80%
  DIGIT_9: '9',             // 跳到90%
  COMMA: ',',               // 上一帧
  PERIOD: '.',              // 下一帧
  LESS_THAN: '<',           // 降低播放速率
  GREATER_THAN: '>',        // 提高播放速率
};

/**
 * 播放器事件类型
 */
export interface PlayerEventCallbacks {
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (frame: number) => void;
  onError?: (error: Error) => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
  onVolumeChange?: (volume: number) => void;
  onRateChange?: (rate: number) => void;
}
