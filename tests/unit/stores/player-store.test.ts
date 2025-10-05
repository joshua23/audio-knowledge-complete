/**
 * player-store.ts 单元测试
 * 测试播放器状态管理功能
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { usePlayerStore, playerSelectors, PlaybackState } from '@/stores/player-store';
import type { PlayerRef } from '@remotion/player';

describe('player-store', () => {
  let mockPlayerRef: { current: Partial<PlayerRef> };

  beforeEach(() => {
    usePlayerStore.getState().reset();

    mockPlayerRef = {
      current: {
        play: vi.fn(),
        pause: vi.fn(),
        toggle: vi.fn(),
        seekTo: vi.fn(),
        setPlaybackRate: vi.fn(),
        setVolume: vi.fn(),
        mute: vi.fn(),
        unmute: vi.fn(),
        getCurrentFrame: vi.fn(() => 120),
        isPlaying: vi.fn(() => false),
        isMuted: vi.fn(() => false),
        getVolume: vi.fn(() => 0.7),
        requestFullscreen: vi.fn(),
        exitFullscreen: vi.fn(),
        isFullscreen: vi.fn(() => false),
      },
    };
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = usePlayerStore.getState();

      expect(state.playerRef).toBeNull();
      expect(state.playbackState).toBe(PlaybackState.IDLE);
      expect(state.currentFrame).toBe(0);
      expect(state.currentTime).toBe(0);
      expect(state.duration).toBe(0);
      expect(state.progress).toBe(0);
      expect(state.volume).toBe(0.7);
      expect(state.isMuted).toBe(false);
      expect(state.playbackRate).toBe(1.0);
      expect(state.loop).toBe(false);
      expect(state.isFullscreen).toBe(false);
      expect(state.showControls).toBe(true);
      expect(state.showTimeDisplay).toBe(true);
      expect(state.error).toBeNull();
      expect(state.fps).toBe(60);
      expect(state.bufferedFrames).toBe(0);
    });
  });

  describe('Player Ref Management', () => {
    it('should set player ref', () => {
      const store = usePlayerStore.getState();
      store.setPlayerRef(mockPlayerRef as any);

      const state = usePlayerStore.getState();
      expect(state.playerRef).toBe(mockPlayerRef);
    });

    it('should clear player ref', () => {
      const store = usePlayerStore.getState();
      store.setPlayerRef(mockPlayerRef as any);
      store.clearPlayerRef();

      const state = usePlayerStore.getState();
      expect(state.playerRef).toBeNull();
    });
  });

  describe('Playback Control', () => {
    beforeEach(() => {
      usePlayerStore.getState().setPlayerRef(mockPlayerRef as any);
    });

    it('should play video', () => {
      const store = usePlayerStore.getState();
      store.play();

      expect(mockPlayerRef.current.play).toHaveBeenCalled();
      expect(usePlayerStore.getState().playbackState).toBe(PlaybackState.PLAYING);
    });

    it('should pause video', () => {
      const store = usePlayerStore.getState();
      store.pause();

      expect(mockPlayerRef.current.pause).toHaveBeenCalled();
      expect(usePlayerStore.getState().playbackState).toBe(PlaybackState.PAUSED);
    });

    it('should toggle playback', () => {
      const store = usePlayerStore.getState();

      // Toggle to playing
      store.updatePlaybackState(PlaybackState.PAUSED);
      store.toggle();

      expect(mockPlayerRef.current.toggle).toHaveBeenCalled();
      expect(usePlayerStore.getState().playbackState).toBe(PlaybackState.PLAYING);

      // Toggle to paused
      store.toggle();
      expect(usePlayerStore.getState().playbackState).toBe(PlaybackState.PAUSED);
    });

    it('should stop video', () => {
      const store = usePlayerStore.getState();
      store.updateCurrentFrame(300, 60);
      store.stop();

      expect(mockPlayerRef.current.pause).toHaveBeenCalled();
      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(0);

      const state = usePlayerStore.getState();
      expect(state.playbackState).toBe(PlaybackState.IDLE);
      expect(state.currentFrame).toBe(0);
      expect(state.currentTime).toBe(0);
      expect(state.progress).toBe(0);
    });

    it('should restart video', () => {
      const store = usePlayerStore.getState();
      store.restart();

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(0);
      expect(mockPlayerRef.current.play).toHaveBeenCalled();

      const state = usePlayerStore.getState();
      expect(state.playbackState).toBe(PlaybackState.PLAYING);
      expect(state.currentFrame).toBe(0);
    });
  });

  describe('Progress Control', () => {
    beforeEach(() => {
      usePlayerStore.getState().setPlayerRef(mockPlayerRef as any);
      usePlayerStore.getState().updateDuration(3600, 60); // 60 seconds
    });

    it('should seek to frame', () => {
      const store = usePlayerStore.getState();
      store.seekToFrame(1800);

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(1800);
    });

    it('should seek to time', () => {
      const store = usePlayerStore.getState();
      store.seekToTime(30); // 30 seconds

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(1800); // 30 * 60fps
    });

    it('should seek to progress percentage', () => {
      const store = usePlayerStore.getState();
      store.seekToProgress(50); // 50%

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(1800); // 50% of 3600 frames
    });

    it('should skip forward', () => {
      const store = usePlayerStore.getState();
      store.updateCurrentFrame(600, 60); // at 10 seconds
      store.skipForward(5); // skip 5 seconds

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(900); // 15 * 60fps
    });

    it('should skip backward', () => {
      const store = usePlayerStore.getState();
      store.updateCurrentFrame(900, 60); // at 15 seconds
      store.skipBackward(5); // skip back 5 seconds

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(600); // 10 * 60fps
    });

    it('should not skip before 0', () => {
      const store = usePlayerStore.getState();
      store.updateCurrentFrame(180, 60); // at 3 seconds
      store.skipBackward(5); // try to skip back 5 seconds

      expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(0);
    });
  });

  describe('Volume Control', () => {
    beforeEach(() => {
      usePlayerStore.getState().setPlayerRef(mockPlayerRef as any);
    });

    it('should set volume', () => {
      const store = usePlayerStore.getState();
      store.setVolume(0.5);

      expect(mockPlayerRef.current.setVolume).toHaveBeenCalledWith(0.5);
      expect(usePlayerStore.getState().volume).toBe(0.5);
    });

    it('should clamp volume to 0-1 range', () => {
      const store = usePlayerStore.getState();

      store.setVolume(1.5);
      expect(usePlayerStore.getState().volume).toBe(1);

      store.setVolume(-0.5);
      expect(usePlayerStore.getState().volume).toBe(0);
    });

    it('should mute audio', () => {
      const store = usePlayerStore.getState();
      store.mute();

      expect(mockPlayerRef.current.mute).toHaveBeenCalled();
      expect(usePlayerStore.getState().isMuted).toBe(true);
    });

    it('should unmute audio', () => {
      const store = usePlayerStore.getState();
      store.unmute();

      expect(mockPlayerRef.current.unmute).toHaveBeenCalled();
      expect(usePlayerStore.getState().isMuted).toBe(false);
    });

    it('should toggle mute', () => {
      const store = usePlayerStore.getState();

      // Unmuted -> Muted
      store.toggleMute();
      expect(mockPlayerRef.current.mute).toHaveBeenCalled();

      // Muted -> Unmuted
      store.toggleMute();
      expect(mockPlayerRef.current.unmute).toHaveBeenCalled();
    });

    it('should set muted when volume is 0', () => {
      const store = usePlayerStore.getState();
      store.setVolume(0);

      expect(usePlayerStore.getState().isMuted).toBe(true);
    });
  });

  describe('Playback Rate Control', () => {
    beforeEach(() => {
      usePlayerStore.getState().setPlayerRef(mockPlayerRef as any);
    });

    it('should set playback rate', () => {
      const store = usePlayerStore.getState();
      store.setPlaybackRate(1.5);

      expect(mockPlayerRef.current.setPlaybackRate).toHaveBeenCalledWith(1.5);
      expect(usePlayerStore.getState().playbackRate).toBe(1.5);
    });

    it('should clamp playback rate to 0.25-2.0 range', () => {
      const store = usePlayerStore.getState();

      store.setPlaybackRate(3.0);
      expect(usePlayerStore.getState().playbackRate).toBe(2.0);

      store.setPlaybackRate(0.1);
      expect(usePlayerStore.getState().playbackRate).toBe(0.25);
    });

    it('should increase playback rate', () => {
      const store = usePlayerStore.getState();

      store.setPlaybackRate(1.0);
      store.increasePlaybackRate();

      expect(usePlayerStore.getState().playbackRate).toBe(1.25);
    });

    it('should decrease playback rate', () => {
      const store = usePlayerStore.getState();

      store.setPlaybackRate(1.0);
      store.decreasePlaybackRate();

      expect(usePlayerStore.getState().playbackRate).toBe(0.75);
    });

    it('should not increase beyond 2.0', () => {
      const store = usePlayerStore.getState();

      store.setPlaybackRate(2.0);
      store.increasePlaybackRate();

      expect(usePlayerStore.getState().playbackRate).toBe(2.0);
    });

    it('should not decrease below 0.25', () => {
      const store = usePlayerStore.getState();

      store.setPlaybackRate(0.25);
      store.decreasePlaybackRate();

      expect(usePlayerStore.getState().playbackRate).toBe(0.25);
    });
  });

  describe('Loop Control', () => {
    it('should set loop', () => {
      const store = usePlayerStore.getState();
      store.setLoop(true);

      expect(usePlayerStore.getState().loop).toBe(true);
    });

    it('should toggle loop', () => {
      const store = usePlayerStore.getState();

      store.toggleLoop();
      expect(usePlayerStore.getState().loop).toBe(true);

      store.toggleLoop();
      expect(usePlayerStore.getState().loop).toBe(false);
    });
  });

  describe('Fullscreen Control', () => {
    beforeEach(() => {
      usePlayerStore.getState().setPlayerRef(mockPlayerRef as any);
    });

    it('should enter fullscreen', () => {
      const store = usePlayerStore.getState();
      store.enterFullscreen();

      expect(mockPlayerRef.current.requestFullscreen).toHaveBeenCalled();
    });

    it('should exit fullscreen', () => {
      const store = usePlayerStore.getState();
      store.exitFullscreen();

      expect(mockPlayerRef.current.exitFullscreen).toHaveBeenCalled();
    });

    it('should toggle fullscreen', () => {
      const store = usePlayerStore.getState();

      // Not fullscreen -> fullscreen
      store.updateFullscreenState(false);
      store.toggleFullscreen();
      expect(mockPlayerRef.current.requestFullscreen).toHaveBeenCalled();

      // Fullscreen -> not fullscreen
      store.updateFullscreenState(true);
      store.toggleFullscreen();
      expect(mockPlayerRef.current.exitFullscreen).toHaveBeenCalled();
    });
  });

  describe('UI Control', () => {
    it('should set show controls', () => {
      const store = usePlayerStore.getState();
      store.setShowControls(false);

      expect(usePlayerStore.getState().showControls).toBe(false);
    });

    it('should toggle controls', () => {
      const store = usePlayerStore.getState();

      store.toggleControls();
      expect(usePlayerStore.getState().showControls).toBe(false);

      store.toggleControls();
      expect(usePlayerStore.getState().showControls).toBe(true);
    });

    it('should set show time display', () => {
      const store = usePlayerStore.getState();
      store.setShowTimeDisplay(false);

      expect(usePlayerStore.getState().showTimeDisplay).toBe(false);
    });
  });

  describe('State Updates', () => {
    it('should update playback state', () => {
      const store = usePlayerStore.getState();
      store.updatePlaybackState(PlaybackState.PLAYING);

      expect(usePlayerStore.getState().playbackState).toBe(PlaybackState.PLAYING);
    });

    it('should update current frame and calculate time/progress', () => {
      const store = usePlayerStore.getState();
      store.updateDuration(3600, 60); // 60 seconds total
      store.updateCurrentFrame(1800, 60); // frame 1800 at 60fps

      const state = usePlayerStore.getState();
      expect(state.currentFrame).toBe(1800);
      expect(state.currentTime).toBe(30); // 1800 / 60
      expect(state.progress).toBe(50); // 30 / 60 * 100
    });

    it('should update duration', () => {
      const store = usePlayerStore.getState();
      store.updateDuration(7200, 60);

      const state = usePlayerStore.getState();
      expect(state.duration).toBe(120); // 7200 / 60
      expect(state.fps).toBe(60);
    });

    it('should update fullscreen state', () => {
      const store = usePlayerStore.getState();
      store.updateFullscreenState(true);

      expect(usePlayerStore.getState().isFullscreen).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should set error', () => {
      const store = usePlayerStore.getState();
      const error = new Error('Test error');

      store.setError(error);

      const state = usePlayerStore.getState();
      expect(state.error).toBe(error);
      expect(state.playbackState).toBe(PlaybackState.ERROR);
    });

    it('should clear error', () => {
      const store = usePlayerStore.getState();
      const error = new Error('Test error');

      store.setError(error);
      store.clearError();

      expect(usePlayerStore.getState().error).toBeNull();
    });
  });

  describe('Performance Monitoring', () => {
    it('should update FPS', () => {
      const store = usePlayerStore.getState();
      store.updateFps(30);

      expect(usePlayerStore.getState().fps).toBe(30);
    });

    it('should update buffered frames', () => {
      const store = usePlayerStore.getState();
      store.updateBufferedFrames(500);

      expect(usePlayerStore.getState().bufferedFrames).toBe(500);
    });
  });

  describe('Reset', () => {
    it('should reset all state except playerRef', () => {
      const store = usePlayerStore.getState();

      // Set various states
      store.setPlayerRef(mockPlayerRef as any);
      store.updatePlaybackState(PlaybackState.PLAYING);
      store.updateCurrentFrame(1800, 60);
      store.setVolume(0.5);
      store.setPlaybackRate(1.5);

      // Reset
      store.reset();

      const state = usePlayerStore.getState();
      expect(state.playerRef).toBe(mockPlayerRef); // preserved
      expect(state.playbackState).toBe(PlaybackState.IDLE);
      expect(state.currentFrame).toBe(0);
      expect(state.volume).toBe(0.7);
      expect(state.playbackRate).toBe(1.0);
    });
  });

  describe('Selector Logic', () => {
    it('should correctly identify playing state', () => {
      const store = usePlayerStore.getState();
      store.updatePlaybackState(PlaybackState.PLAYING);

      const state = usePlayerStore.getState();
      expect(state.playbackState === PlaybackState.PLAYING).toBe(true);
    });

    it('should correctly identify paused state', () => {
      const store = usePlayerStore.getState();
      store.updatePlaybackState(PlaybackState.PAUSED);

      const state = usePlayerStore.getState();
      expect(state.playbackState === PlaybackState.PAUSED).toBe(true);
    });

    it('should correctly identify ended state', () => {
      const store = usePlayerStore.getState();
      store.updatePlaybackState(PlaybackState.ENDED);

      const state = usePlayerStore.getState();
      expect(state.playbackState === PlaybackState.ENDED).toBe(true);
    });

    it('should correctly identify error state', () => {
      const store = usePlayerStore.getState();
      store.setError(new Error('Test error'));

      const state = usePlayerStore.getState();
      expect(state.error !== null).toBe(true);
    });

    it('should provide playback state directly', () => {
      const store = usePlayerStore.getState();
      store.updatePlaybackState(PlaybackState.BUFFERING);

      const state = usePlayerStore.getState();
      expect(state.playbackState).toBe(PlaybackState.BUFFERING);
    });
  });
});
