/**
 * player-config.ts 单元测试
 * 测试播放器配置构建和工具函数
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerRef } from '@remotion/player';
import {
  buildPlayerConfig,
  defaultPlayerConfig,
  defaultControls,
  defaultStyle,
  playerUtils,
  keyboardShortcuts,
} from '@/remotion-player/player-config';

describe('player-config', () => {
  describe('defaultControls', () => {
    it('should have all control flags enabled by default', () => {
      expect(defaultControls).toEqual({
        showPlaybackRateControl: true,
        showVolumeControl: true,
        showTimeDisplay: true,
        showFullscreenButton: true,
        showProgressBar: true,
      });
    });
  });

  describe('defaultStyle', () => {
    it('should have correct default style values', () => {
      expect(defaultStyle).toEqual({
        width: '100%',
        height: 'auto',
        backgroundColor: '#000000',
        borderRadius: 8,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      });
    });
  });

  describe('defaultPlayerConfig', () => {
    it('should have correct default configuration', () => {
      expect(defaultPlayerConfig).toMatchObject({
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
      });
    });
  });

  describe('buildPlayerConfig', () => {
    it('should build config with required parameters', () => {
      const config = buildPlayerConfig('test-comp', 60, 3600);

      expect(config).toMatchObject({
        compositionId: 'test-comp',
        fps: 60,
        durationInFrames: 3600,
        ...defaultPlayerConfig,
      });
    });

    it('should merge custom config with defaults', () => {
      const config = buildPlayerConfig('test-comp', 60, 3600, {
        loop: true,
        autoPlay: true,
        playbackRate: 1.5,
      });

      expect(config.loop).toBe(true);
      expect(config.autoPlay).toBe(true);
      expect(config.playbackRate).toBe(1.5);
      expect(config.clickToPlay).toBe(true); // default value
    });

    it('should merge custom controls with default controls', () => {
      const config = buildPlayerConfig('test-comp', 60, 3600, {
        controls: {
          showPlaybackRateControl: false,
          showVolumeControl: false,
        },
      });

      expect(config.controls.showPlaybackRateControl).toBe(false);
      expect(config.controls.showVolumeControl).toBe(false);
      expect(config.controls.showTimeDisplay).toBe(true); // default value
      expect(config.controls.showFullscreenButton).toBe(true); // default value
      expect(config.controls.showProgressBar).toBe(true); // default value
    });

    it('should merge custom style with default style', () => {
      const config = buildPlayerConfig('test-comp', 60, 3600, {
        style: {
          width: 800,
          height: 450,
          backgroundColor: '#ffffff',
        },
      });

      expect(config.style.width).toBe(800);
      expect(config.style.height).toBe(450);
      expect(config.style.backgroundColor).toBe('#ffffff');
      expect(config.style.borderRadius).toBe(8); // default value
      expect(config.style.boxShadow).toBe('0 4px 6px rgba(0, 0, 0, 0.1)'); // default value
    });
  });

  describe('playerUtils', () => {
    let mockPlayerRef: { current: Partial<PlayerRef> };

    beforeEach(() => {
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

    describe('play', () => {
      it('should call play on player ref', () => {
        playerUtils.play(mockPlayerRef as any);
        expect(mockPlayerRef.current.play).toHaveBeenCalled();
      });
    });

    describe('pause', () => {
      it('should call pause on player ref', () => {
        playerUtils.pause(mockPlayerRef as any);
        expect(mockPlayerRef.current.pause).toHaveBeenCalled();
      });
    });

    describe('toggle', () => {
      it('should call toggle on player ref', () => {
        playerUtils.toggle(mockPlayerRef as any);
        expect(mockPlayerRef.current.toggle).toHaveBeenCalled();
      });
    });

    describe('seekToFrame', () => {
      it('should call seekTo with frame number', () => {
        playerUtils.seekToFrame(mockPlayerRef as any, 300);
        expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(300);
      });
    });

    describe('seekToTime', () => {
      it('should convert time to frame and seek', () => {
        playerUtils.seekToTime(mockPlayerRef as any, 5, 60);
        expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(300); // 5 * 60
      });

      it('should handle fractional seconds correctly', () => {
        playerUtils.seekToTime(mockPlayerRef as any, 5.5, 60);
        expect(mockPlayerRef.current.seekTo).toHaveBeenCalledWith(330); // floor(5.5 * 60)
      });
    });

    describe('setPlaybackRate', () => {
      it('should call setPlaybackRate with valid rate', () => {
        playerUtils.setPlaybackRate(mockPlayerRef as any, 1.5);
        expect(mockPlayerRef.current.setPlaybackRate).toHaveBeenCalledWith(1.5);
      });

      it('should throw error for non-positive rate', () => {
        expect(() => playerUtils.setPlaybackRate(mockPlayerRef as any, 0)).toThrow(
          'Playback rate must be greater than 0'
        );
        expect(() => playerUtils.setPlaybackRate(mockPlayerRef as any, -1)).toThrow(
          'Playback rate must be greater than 0'
        );
      });
    });

    describe('setVolume', () => {
      it('should call setVolume with valid volume', () => {
        playerUtils.setVolume(mockPlayerRef as any, 0.5);
        expect(mockPlayerRef.current.setVolume).toHaveBeenCalledWith(0.5);
      });

      it('should throw error for volume out of range', () => {
        expect(() => playerUtils.setVolume(mockPlayerRef as any, -0.1)).toThrow(
          'Volume must be between 0 and 1'
        );
        expect(() => playerUtils.setVolume(mockPlayerRef as any, 1.1)).toThrow(
          'Volume must be between 0 and 1'
        );
      });

      it('should accept boundary values', () => {
        playerUtils.setVolume(mockPlayerRef as any, 0);
        expect(mockPlayerRef.current.setVolume).toHaveBeenCalledWith(0);

        playerUtils.setVolume(mockPlayerRef as any, 1);
        expect(mockPlayerRef.current.setVolume).toHaveBeenCalledWith(1);
      });
    });

    describe('mute and unmute', () => {
      it('should call mute on player ref', () => {
        playerUtils.mute(mockPlayerRef as any);
        expect(mockPlayerRef.current.mute).toHaveBeenCalled();
      });

      it('should call unmute on player ref', () => {
        playerUtils.unmute(mockPlayerRef as any);
        expect(mockPlayerRef.current.unmute).toHaveBeenCalled();
      });
    });

    describe('getCurrentFrame', () => {
      it('should return current frame', () => {
        const frame = playerUtils.getCurrentFrame(mockPlayerRef as any);
        expect(frame).toBe(120);
      });

      it('should return null if player ref is not available', () => {
        const emptyRef = { current: null };
        const frame = playerUtils.getCurrentFrame(emptyRef as any);
        expect(frame).toBeNull();
      });
    });

    describe('getCurrentTime', () => {
      it('should convert current frame to time', () => {
        const time = playerUtils.getCurrentTime(mockPlayerRef as any, 60);
        expect(time).toBe(2); // 120 / 60
      });

      it('should return null if player ref is not available', () => {
        const emptyRef = { current: null };
        const time = playerUtils.getCurrentTime(emptyRef as any, 60);
        expect(time).toBeNull();
      });
    });

    describe('isPlaying', () => {
      it('should return playing state', () => {
        const playing = playerUtils.isPlaying(mockPlayerRef as any);
        expect(playing).toBe(false);
      });

      it('should return false if player ref is not available', () => {
        const emptyRef = { current: null };
        const playing = playerUtils.isPlaying(emptyRef as any);
        expect(playing).toBe(false);
      });
    });

    describe('isMuted', () => {
      it('should return muted state', () => {
        const muted = playerUtils.isMuted(mockPlayerRef as any);
        expect(muted).toBe(false);
      });

      it('should return false if player ref is not available', () => {
        const emptyRef = { current: null };
        const muted = playerUtils.isMuted(emptyRef as any);
        expect(muted).toBe(false);
      });
    });

    describe('getVolume', () => {
      it('should return current volume', () => {
        const volume = playerUtils.getVolume(mockPlayerRef as any);
        expect(volume).toBe(0.7);
      });

      it('should return null if player ref is not available', () => {
        const emptyRef = { current: null };
        const volume = playerUtils.getVolume(emptyRef as any);
        expect(volume).toBeNull();
      });
    });

    describe('fullscreen', () => {
      it('should call requestFullscreen', () => {
        playerUtils.requestFullscreen(mockPlayerRef as any);
        expect(mockPlayerRef.current.requestFullscreen).toHaveBeenCalled();
      });

      it('should call exitFullscreen', () => {
        playerUtils.exitFullscreen(mockPlayerRef as any);
        expect(mockPlayerRef.current.exitFullscreen).toHaveBeenCalled();
      });

      it('should return fullscreen state', () => {
        const fullscreen = playerUtils.isFullscreen(mockPlayerRef as any);
        expect(fullscreen).toBe(false);
      });
    });
  });

  describe('keyboardShortcuts', () => {
    it('should have all required keyboard shortcuts defined', () => {
      expect(keyboardShortcuts.SPACE).toBe('Space');
      expect(keyboardShortcuts.K).toBe('k');
      expect(keyboardShortcuts.LEFT_ARROW).toBe('ArrowLeft');
      expect(keyboardShortcuts.RIGHT_ARROW).toBe('ArrowRight');
      expect(keyboardShortcuts.J).toBe('j');
      expect(keyboardShortcuts.L).toBe('l');
      expect(keyboardShortcuts.M).toBe('m');
      expect(keyboardShortcuts.F).toBe('f');
      expect(keyboardShortcuts.UP_ARROW).toBe('ArrowUp');
      expect(keyboardShortcuts.DOWN_ARROW).toBe('ArrowDown');
    });

    it('should have number shortcuts for seeking', () => {
      expect(keyboardShortcuts.DIGIT_0).toBe('0');
      expect(keyboardShortcuts.DIGIT_1).toBe('1');
      expect(keyboardShortcuts.DIGIT_9).toBe('9');
    });

    it('should have frame navigation shortcuts', () => {
      expect(keyboardShortcuts.COMMA).toBe(',');
      expect(keyboardShortcuts.PERIOD).toBe('.');
    });

    it('should have playback rate shortcuts', () => {
      expect(keyboardShortcuts.LESS_THAN).toBe('<');
      expect(keyboardShortcuts.GREATER_THAN).toBe('>');
    });
  });
});
