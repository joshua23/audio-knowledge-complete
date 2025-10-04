import { interpolate, spring, SpringConfig } from 'remotion';

export const springConfig: SpringConfig = {
  damping: 100,
  mass: 0.5,
  stiffness: 200,
  overshootClamping: false,
};

export const fastSpring: SpringConfig = {
  damping: 200,
  mass: 0.3,
  stiffness: 300,
  overshootClamping: false,
};

export const smoothSpring: SpringConfig = {
  damping: 80,
  mass: 0.8,
  stiffness: 150,
  overshootClamping: false,
};

export const fadeIn = (frame: number, fps: number, duration: number = 0.5) => {
  return interpolate(frame, [0, duration * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const fadeOut = (frame: number, totalFrames: number, fps: number, duration: number = 0.5) => {
  return interpolate(frame, [totalFrames - duration * fps, totalFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const scaleIn = (frame: number, fps: number, delay: number = 0) => {
  return spring({
    frame: frame - delay * fps,
    fps,
    config: springConfig,
    from: 0,
    to: 1,
  });
};

export const slideInFromLeft = (frame: number, fps: number, distance: number = 200) => {
  return interpolate(frame, [0, fps * 0.8], [-distance, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const slideInFromRight = (frame: number, fps: number, distance: number = 200) => {
  return interpolate(frame, [0, fps * 0.8], [distance, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const slideInFromTop = (frame: number, fps: number, distance: number = 200) => {
  return interpolate(frame, [0, fps * 0.8], [-distance, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const slideInFromBottom = (frame: number, fps: number, distance: number = 200) => {
  return interpolate(frame, [0, fps * 0.8], [distance, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const rotateIn = (frame: number, fps: number) => {
  return interpolate(frame, [0, fps * 0.6], [180, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const pulse = (frame: number, fps: number, speed: number = 1) => {
  return 1 + Math.sin((frame / fps) * speed * Math.PI * 2) * 0.1;
};

export const wave = (frame: number, fps: number, amplitude: number = 10, frequency: number = 2) => {
  return Math.sin((frame / fps) * frequency * Math.PI * 2) * amplitude;
};

export const staggerDelay = (index: number, delayPerItem: number = 0.1) => {
  return index * delayPerItem;
};
