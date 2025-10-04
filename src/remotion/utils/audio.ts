import { interpolate } from 'remotion';

export const fadeInAudio = (frame: number, fps: number, duration: number = 2) => {
  return interpolate(frame, [0, duration * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const fadeOutAudio = (
  frame: number,
  totalFrames: number,
  fps: number,
  duration: number = 2
) => {
  return interpolate(frame, [totalFrames - duration * fps, totalFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const audioVolume = (
  frame: number,
  totalFrames: number,
  fps: number,
  baseVolume: number = 0.3
) => {
  const fadeIn = fadeInAudio(frame, fps, 2);
  const fadeOut = fadeOutAudio(frame, totalFrames, fps, 2);
  return Math.min(fadeIn, fadeOut) * baseVolume;
};
