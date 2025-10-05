/**
 * Player Store - 播放器状态管理
 * 管理Remotion Player的播放状态、控制和配置
 */

import { create } from 'zustand';
import type { PlayerRef } from '@remotion/player';

/**
 * 播放状态枚举
 */
export enum PlaybackState {
  IDLE = 'idle',
  PLAYING = 'playing',
  PAUSED = 'paused',
  ENDED = 'ended',
  BUFFERING = 'buffering',
  ERROR = 'error',
}

/**
 * 播放器状态接口
 */
export interface PlayerState {
  // Player Ref
  playerRef: React.RefObject<PlayerRef> | null;

  // 播放状态
  playbackState: PlaybackState;
  currentFrame: number;
  currentTime: number; // seconds
  duration: number; // seconds
  progress: number; // 0-100

  // 音频状态
  volume: number; // 0-1
  isMuted: boolean;

  // 播放控制
  playbackRate: number; // 0.25 - 2.0
  loop: boolean;

  // UI状态
  isFullscreen: boolean;
  showControls: boolean;
  showTimeDisplay: boolean;

  // 错误状态
  error: Error | null;

  // 性能指标
  fps: number;
  bufferedFrames: number;
}

/**
 * 播放器操作接口
 */
export interface PlayerActions {
  // Player Ref管理
  setPlayerRef: (ref: React.RefObject<PlayerRef>) => void;
  clearPlayerRef: () => void;

  // 播放控制
  play: () => void;
  pause: () => void;
  toggle: () => void;
  stop: () => void;
  restart: () => void;

  // 进度控制
  seekToFrame: (frame: number) => void;
  seekToTime: (time: number) => void;
  seekToProgress: (progress: number) => void; // 0-100
  skipForward: (seconds: number) => void;
  skipBackward: (seconds: number) => void;

  // 音频控制
  setVolume: (volume: number) => void;
  mute: () => void;
  unmute: () => void;
  toggleMute: () => void;

  // 播放速率控制
  setPlaybackRate: (rate: number) => void;
  increasePlaybackRate: () => void;
  decreasePlaybackRate: () => void;

  // 循环控制
  setLoop: (loop: boolean) => void;
  toggleLoop: () => void;

  // 全屏控制
  enterFullscreen: () => void;
  exitFullscreen: () => void;
  toggleFullscreen: () => void;

  // UI控制
  setShowControls: (show: boolean) => void;
  toggleControls: () => void;
  setShowTimeDisplay: (show: boolean) => void;

  // 状态更新（由播放器事件触发）
  updatePlaybackState: (state: PlaybackState) => void;
  updateCurrentFrame: (frame: number, fps: number) => void;
  updateDuration: (frames: number, fps: number) => void;
  updateFullscreenState: (isFullscreen: boolean) => void;

  // 错误处理
  setError: (error: Error) => void;
  clearError: () => void;

  // 性能监控
  updateFps: (fps: number) => void;
  updateBufferedFrames: (frames: number) => void;

  // 重置
  reset: () => void;
}

/**
 * 初始状态
 */
const initialState: PlayerState = {
  playerRef: null,
  playbackState: PlaybackState.IDLE,
  currentFrame: 0,
  currentTime: 0,
  duration: 0,
  progress: 0,
  volume: 0.7,
  isMuted: false,
  playbackRate: 1.0,
  loop: false,
  isFullscreen: false,
  showControls: true,
  showTimeDisplay: true,
  error: null,
  fps: 60,
  bufferedFrames: 0,
};

/**
 * 播放速率预设
 */
const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];

/**
 * Player Store
 */
export const usePlayerStore = create<PlayerState & PlayerActions>((set, get) => ({
  // 初始状态
  ...initialState,

  // Player Ref管理
  setPlayerRef: (ref) => {
    set({ playerRef: ref });
  },

  clearPlayerRef: () => {
    set({ playerRef: null });
  },

  // 播放控制
  play: () => {
    const { playerRef } = get();
    playerRef?.current?.play();
    set({ playbackState: PlaybackState.PLAYING });
  },

  pause: () => {
    const { playerRef } = get();
    playerRef?.current?.pause();
    set({ playbackState: PlaybackState.PAUSED });
  },

  toggle: () => {
    const { playerRef, playbackState } = get();
    playerRef?.current?.toggle();

    set({
      playbackState:
        playbackState === PlaybackState.PLAYING
          ? PlaybackState.PAUSED
          : PlaybackState.PLAYING,
    });
  },

  stop: () => {
    const { playerRef } = get();
    playerRef?.current?.pause();
    playerRef?.current?.seekTo(0);
    set({
      playbackState: PlaybackState.IDLE,
      currentFrame: 0,
      currentTime: 0,
      progress: 0,
    });
  },

  restart: () => {
    const { playerRef } = get();
    playerRef?.current?.seekTo(0);
    playerRef?.current?.play();
    set({
      playbackState: PlaybackState.PLAYING,
      currentFrame: 0,
      currentTime: 0,
      progress: 0,
    });
  },

  // 进度控制
  seekToFrame: (frame: number) => {
    const { playerRef } = get();
    playerRef?.current?.seekTo(frame);
  },

  seekToTime: (time: number) => {
    const { playerRef, fps } = get();
    const frame = Math.floor(time * fps);
    playerRef?.current?.seekTo(frame);
  },

  seekToProgress: (progress: number) => {
    const { playerRef, duration, fps } = get();
    const time = (progress / 100) * duration;
    const frame = Math.floor(time * fps);
    playerRef?.current?.seekTo(frame);
  },

  skipForward: (seconds: number) => {
    const { currentTime } = get();
    get().seekToTime(currentTime + seconds);
  },

  skipBackward: (seconds: number) => {
    const { currentTime } = get();
    get().seekToTime(Math.max(0, currentTime - seconds));
  },

  // 音频控制
  setVolume: (volume: number) => {
    const { playerRef } = get();
    const clampedVolume = Math.max(0, Math.min(1, volume));
    playerRef?.current?.setVolume(clampedVolume);
    set({ volume: clampedVolume, isMuted: clampedVolume === 0 });
  },

  mute: () => {
    const { playerRef } = get();
    playerRef?.current?.mute();
    set({ isMuted: true });
  },

  unmute: () => {
    const { playerRef } = get();
    playerRef?.current?.unmute();
    set({ isMuted: false });
  },

  toggleMute: () => {
    const { isMuted } = get();
    if (isMuted) {
      get().unmute();
    } else {
      get().mute();
    }
  },

  // 播放速率控制
  setPlaybackRate: (rate: number) => {
    const { playerRef } = get();
    const clampedRate = Math.max(0.25, Math.min(2.0, rate));
    playerRef?.current?.setPlaybackRate(clampedRate);
    set({ playbackRate: clampedRate });
  },

  increasePlaybackRate: () => {
    const { playbackRate } = get();
    const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    const nextIndex = Math.min(currentIndex + 1, PLAYBACK_RATES.length - 1);
    get().setPlaybackRate(PLAYBACK_RATES[nextIndex]);
  },

  decreasePlaybackRate: () => {
    const { playbackRate } = get();
    const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    const nextIndex = Math.max(currentIndex - 1, 0);
    get().setPlaybackRate(PLAYBACK_RATES[nextIndex]);
  },

  // 循环控制
  setLoop: (loop: boolean) => {
    set({ loop });
  },

  toggleLoop: () => {
    set((state) => ({ loop: !state.loop }));
  },

  // 全屏控制
  enterFullscreen: () => {
    const { playerRef } = get();
    playerRef?.current?.requestFullscreen();
  },

  exitFullscreen: () => {
    const { playerRef } = get();
    playerRef?.current?.exitFullscreen();
  },

  toggleFullscreen: () => {
    const { isFullscreen } = get();
    if (isFullscreen) {
      get().exitFullscreen();
    } else {
      get().enterFullscreen();
    }
  },

  // UI控制
  setShowControls: (show: boolean) => {
    set({ showControls: show });
  },

  toggleControls: () => {
    set((state) => ({ showControls: !state.showControls }));
  },

  setShowTimeDisplay: (show: boolean) => {
    set({ showTimeDisplay: show });
  },

  // 状态更新
  updatePlaybackState: (playbackState: PlaybackState) => {
    set({ playbackState });
  },

  updateCurrentFrame: (frame: number, fps: number) => {
    const { duration } = get();
    const currentTime = frame / fps;
    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    set({
      currentFrame: frame,
      currentTime,
      progress,
    });
  },

  updateDuration: (frames: number, fps: number) => {
    const duration = frames / fps;
    set({ duration, fps });
  },

  updateFullscreenState: (isFullscreen: boolean) => {
    set({ isFullscreen });
  },

  // 错误处理
  setError: (error: Error) => {
    set({
      error,
      playbackState: PlaybackState.ERROR,
    });
  },

  clearError: () => {
    set({ error: null });
  },

  // 性能监控
  updateFps: (fps: number) => {
    set({ fps });
  },

  updateBufferedFrames: (frames: number) => {
    set({ bufferedFrames: frames });
  },

  // 重置
  reset: () => {
    set({
      ...initialState,
      playerRef: get().playerRef, // 保留playerRef
    });
  },
}));

/**
 * Selectors - 优化的状态选择器
 */
export const playerSelectors = {
  // 基本选择器
  usePlaybackState: () => usePlayerStore((state) => state.playbackState),
  useCurrentFrame: () => usePlayerStore((state) => state.currentFrame),
  useCurrentTime: () => usePlayerStore((state) => state.currentTime),
  useDuration: () => usePlayerStore((state) => state.duration),
  useProgress: () => usePlayerStore((state) => state.progress),
  useVolume: () => usePlayerStore((state) => state.volume),
  useIsMuted: () => usePlayerStore((state) => state.isMuted),
  usePlaybackRate: () => usePlayerStore((state) => state.playbackRate),
  useIsFullscreen: () => usePlayerStore((state) => state.isFullscreen),

  // 派生选择器
  useIsPlaying: () => usePlayerStore((state) => state.playbackState === PlaybackState.PLAYING),
  useIsPaused: () => usePlayerStore((state) => state.playbackState === PlaybackState.PAUSED),
  useIsEnded: () => usePlayerStore((state) => state.playbackState === PlaybackState.ENDED),
  useHasError: () => usePlayerStore((state) => state.error !== null),

  // 格式化选择器
  useFormattedTime: () => {
    const currentTime = usePlayerStore((state) => state.currentTime);
    const duration = usePlayerStore((state) => state.duration);

    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return {
      current: formatTime(currentTime),
      total: formatTime(duration),
      formatted: `${formatTime(currentTime)} / ${formatTime(duration)}`,
    };
  },

  // 组合选择器
  usePlayerStatus: () => usePlayerStore((state) => ({
    playbackState: state.playbackState,
    progress: state.progress,
    volume: state.volume,
    isMuted: state.isMuted,
    playbackRate: state.playbackRate,
    isFullscreen: state.isFullscreen,
  })),
};

/**
 * 键盘快捷键处理
 */
export const usePlayerKeyboardShortcuts = (enabled: boolean = true) => {
  const store = usePlayerStore();

  if (typeof window === 'undefined' || !enabled) {
    return;
  }

  const handleKeyPress = (event: KeyboardEvent) => {
    // 防止在输入框中触发
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    switch (event.key.toLowerCase()) {
      case ' ':
      case 'k':
        event.preventDefault();
        store.toggle();
        break;
      case 'arrowleft':
        event.preventDefault();
        store.skipBackward(5);
        break;
      case 'arrowright':
        event.preventDefault();
        store.skipForward(5);
        break;
      case 'j':
        event.preventDefault();
        store.skipBackward(10);
        break;
      case 'l':
        event.preventDefault();
        store.skipForward(10);
        break;
      case 'm':
        event.preventDefault();
        store.toggleMute();
        break;
      case 'f':
        event.preventDefault();
        store.toggleFullscreen();
        break;
      case 'arrowup':
        event.preventDefault();
        store.setVolume(Math.min(1, store.volume + 0.1));
        break;
      case 'arrowdown':
        event.preventDefault();
        store.setVolume(Math.max(0, store.volume - 0.1));
        break;
      case ',':
        event.preventDefault();
        store.seekToFrame(Math.max(0, store.currentFrame - 1));
        break;
      case '.':
        event.preventDefault();
        store.seekToFrame(store.currentFrame + 1);
        break;
      case '<':
        event.preventDefault();
        store.decreasePlaybackRate();
        break;
      case '>':
        event.preventDefault();
        store.increasePlaybackRate();
        break;
      case '0':
        event.preventDefault();
        store.seekToProgress(0);
        break;
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        event.preventDefault();
        store.seekToProgress(parseInt(event.key) * 10);
        break;
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }
};
