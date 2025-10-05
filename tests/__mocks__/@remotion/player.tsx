/**
 * Mock for @remotion/player
 */

import React from 'react';

export interface PlayerRef {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seekTo: (frame: number) => void;
  setPlaybackRate: (rate: number) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unmute: () => void;
  getCurrentFrame: () => number;
  isPlaying: () => boolean;
  isMuted: () => boolean;
  getVolume: () => number;
  requestFullscreen: () => void;
  exitFullscreen: () => void;
  isFullscreen: () => boolean;
}

export const Player = React.forwardRef<PlayerRef, any>((props, ref) => {
  return (
    <div data-testid="mock-player" ref={ref as any}>
      Mock Player - {props.inputProps?.title || 'No Title'}
    </div>
  );
});

Player.displayName = 'Player';
