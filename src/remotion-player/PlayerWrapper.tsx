/**
 * Remotion Player 包装器组件
 * 提供完整的播放器功能和API接口
 */

import React, { useRef, useCallback, useEffect, useState } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import type {
  PlayerConfig,
  PlayerEventCallbacks,
} from './player-config';
import { playerUtils } from './player-config';

export interface PlayerWrapperProps {
  /** 播放器配置 */
  config: PlayerConfig;
  /** Composition组件 */
  component: React.ComponentType<any>;
  /** Composition的输入props */
  inputProps: any;
  /** 播放器尺寸 */
  width: number;
  height: number;
  /** 事件回调 */
  callbacks?: PlayerEventCallbacks;
  /** 自定义className */
  className?: string;
}

/**
 * PlayerWrapper组件
 * 封装Remotion Player，提供完整的控制API和事件处理
 */
export const PlayerWrapper: React.FC<PlayerWrapperProps> = ({
  config,
  component,
  inputProps,
  width,
  height,
  callbacks,
  className,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [volume, setVolume] = useState(config.initialVolume ?? 0.7);
  const [isMuted, setIsMuted] = useState(config.initiallyMuted ?? false);
  const [playbackRate, setPlaybackRate] = useState(config.playbackRate ?? 1);

  // 播放事件处理
  const handlePlay = useCallback(() => {
    setIsPlaying(true);
    callbacks?.onPlay?.();
  }, [callbacks]);

  // 暂停事件处理
  const handlePause = useCallback(() => {
    setIsPlaying(false);
    callbacks?.onPause?.();
  }, [callbacks]);

  // 结束事件处理
  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    callbacks?.onEnded?.();
  }, [callbacks]);

  // 时间更新事件处理
  const handleTimeUpdate = useCallback((frame: number) => {
    setCurrentFrame(frame);
    callbacks?.onTimeUpdate?.(frame);
  }, [callbacks]);

  // 错误事件处理
  const handleError = useCallback((error: Error) => {
    console.error('Player error:', error);
    callbacks?.onError?.(error);
  }, [callbacks]);

  // 全屏变化事件处理
  const handleFullscreenChange = useCallback((isFullscreen: boolean) => {
    callbacks?.onFullscreenChange?.(isFullscreen);
  }, [callbacks]);

  // 音量变化事件处理
  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    callbacks?.onVolumeChange?.(newVolume);
  }, [callbacks]);

  // 播放速率变化事件处理
  const handleRateChange = useCallback((newRate: number) => {
    setPlaybackRate(newRate);
    callbacks?.onRateChange?.(newRate);
  }, [callbacks]);

  // 暴露播放器控制API
  const controls = {
    play: () => playerUtils.play(playerRef),
    pause: () => playerUtils.pause(playerRef),
    toggle: () => playerUtils.toggle(playerRef),
    seekToFrame: (frame: number) => playerUtils.seekToFrame(playerRef, frame),
    seekToTime: (timeInSeconds: number) => playerUtils.seekToTime(playerRef, timeInSeconds, config.fps),
    setPlaybackRate: (rate: number) => {
      playerUtils.setPlaybackRate(playerRef, rate);
      handleRateChange(rate);
    },
    setVolume: (vol: number) => {
      playerUtils.setVolume(playerRef, vol);
      handleVolumeChange(vol);
    },
    mute: () => {
      playerUtils.mute(playerRef);
      setIsMuted(true);
    },
    unmute: () => {
      playerUtils.unmute(playerRef);
      setIsMuted(false);
    },
    getCurrentFrame: () => playerUtils.getCurrentFrame(playerRef),
    getCurrentTime: () => playerUtils.getCurrentTime(playerRef, config.fps),
    requestFullscreen: () => playerUtils.requestFullscreen(playerRef),
    exitFullscreen: () => playerUtils.exitFullscreen(playerRef),
  };

  // 组件挂载时的初始化
  useEffect(() => {
    if (playerRef.current) {
      // 设置初始音量
      if (config.initialVolume !== undefined) {
        playerUtils.setVolume(playerRef, config.initialVolume);
      }
      // 设置初始静音状态
      if (config.initiallyMuted) {
        playerUtils.mute(playerRef);
      }
      // 设置初始播放速率
      if (config.playbackRate !== undefined && config.playbackRate !== 1) {
        playerUtils.setPlaybackRate(playerRef, config.playbackRate);
      }
    }
  }, [config]);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        ...config.style,
      }}
    >
      <Player
        ref={playerRef}
        component={component}
        inputProps={inputProps}
        durationInFrames={config.durationInFrames}
        fps={config.fps}
        compositionWidth={width}
        compositionHeight={height}
        loop={config.loop}
        autoPlay={config.autoPlay}
        controls={config.controls.showProgressBar}
        clickToPlay={config.clickToPlay}
        doubleClickToFullscreen={config.doubleClickToFullscreen}
        spaceKeyToPlayOrPause={config.spaceKeyToPlayOrPause}
        moveToBeginningWhenEnded={config.moveToBeginningWhenEnded}
        allowFullscreen={config.allowFullscreen}
        style={{
          width: '100%',
          height: '100%',
        }}
      />

      {/* 播放器信息显示（可选） */}
      {config.controls.showTimeDisplay && (
        <div style={{
          position: 'absolute',
          bottom: '60px',
          right: '20px',
          color: 'white',
          fontSize: '14px',
          fontFamily: 'monospace',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          padding: '4px 8px',
          borderRadius: '4px',
          pointerEvents: 'none',
        }}>
          {Math.floor(currentFrame / config.fps)}s / {Math.floor(config.durationInFrames / config.fps)}s
          {playbackRate !== 1 && ` (${playbackRate}x)`}
        </div>
      )}

      {/* 状态指示器（可选） */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        display: 'flex',
        gap: '8px',
        pointerEvents: 'none',
      }}>
        {isPlaying && (
          <div style={{
            backgroundColor: 'rgba(34, 197, 94, 0.8)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
          }}>
            ▶ PLAYING
          </div>
        )}
        {isMuted && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.8)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
          }}>
            🔇 MUTED
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 导出控制器Hook，用于外部控制播放器
 */
export function usePlayerControls() {
  const playerRef = useRef<PlayerRef>(null);

  return {
    playerRef,
    controls: {
      play: () => playerUtils.play(playerRef),
      pause: () => playerUtils.pause(playerRef),
      toggle: () => playerUtils.toggle(playerRef),
      seekToFrame: (frame: number) => playerUtils.seekToFrame(playerRef, frame),
      seekToTime: (timeInSeconds: number, fps: number) =>
        playerUtils.seekToTime(playerRef, timeInSeconds, fps),
      setPlaybackRate: (rate: number) => playerUtils.setPlaybackRate(playerRef, rate),
      setVolume: (volume: number) => playerUtils.setVolume(playerRef, volume),
      mute: () => playerUtils.mute(playerRef),
      unmute: () => playerUtils.unmute(playerRef),
      getCurrentFrame: () => playerUtils.getCurrentFrame(playerRef),
      getCurrentTime: (fps: number) => playerUtils.getCurrentTime(playerRef, fps),
      isPlaying: () => playerUtils.isPlaying(playerRef),
      isMuted: () => playerUtils.isMuted(playerRef),
      getVolume: () => playerUtils.getVolume(playerRef),
      requestFullscreen: () => playerUtils.requestFullscreen(playerRef),
      exitFullscreen: () => playerUtils.exitFullscreen(playerRef),
      isFullscreen: () => playerUtils.isFullscreen(playerRef),
    },
  };
}

export default PlayerWrapper;
