/**
 * ProgressTracker 单元测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProgressTracker } from '../../../src/services/render/progress-tracker';
import type { RenderProgress, RenderStage } from '../../../src/types/render.types';

describe('ProgressTracker', () => {
  let tracker: ProgressTracker;
  let mockCallback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    tracker = new ProgressTracker();
    mockCallback = vi.fn();
  });

  describe('onProgress', () => {
    it('should register progress callback', () => {
      tracker.onProgress(mockCallback);
      tracker.update({ renderedFrames: 10 });

      expect(mockCallback).toHaveBeenCalled();
    });

    it('should return unsubscribe function', () => {
      const unsubscribe = tracker.onProgress(mockCallback);
      unsubscribe();

      tracker.update({ renderedFrames: 10 });
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('should support multiple callbacks', () => {
      const callback2 = vi.fn();

      tracker.onProgress(mockCallback);
      tracker.onProgress(callback2);

      tracker.update({ renderedFrames: 10 });

      expect(mockCallback).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update progress', () => {
      tracker.onProgress(mockCallback);

      tracker.update({
        renderedFrames: 100,
        totalFrames: 1000,
        percent: 10,
      });

      const progress = tracker.getCurrentProgress();
      expect(progress?.renderedFrames).toBe(100);
      expect(progress?.totalFrames).toBe(1000);
      expect(progress?.percent).toBe(10);
    });

    it('should merge with existing progress', async () => {
      tracker.update({ renderedFrames: 50, totalFrames: 1000 });

      // Wait for throttle interval to pass
      await new Promise(resolve => setTimeout(resolve, 150));

      tracker.update({ renderedFrames: 100 });

      const progress = tracker.getCurrentProgress();
      expect(progress?.renderedFrames).toBe(100);
      expect(progress?.totalFrames).toBe(1000);
    });

    it('should throttle updates based on interval', () => {
      tracker.onProgress(mockCallback);

      tracker.update({ renderedFrames: 1 });
      tracker.update({ renderedFrames: 2 });
      tracker.update({ renderedFrames: 3 });

      // Should only call once due to throttling
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it('should not throttle important stage changes', () => {
      tracker.onProgress(mockCallback);

      tracker.update({ stage: 'bundling' as RenderStage });
      tracker.update({ stage: 'rendering' as RenderStage });
      tracker.update({ stage: 'encoding' as RenderStage });

      // Should call for each stage change
      expect(mockCallback).toHaveBeenCalledTimes(3);
    });

    it('should handle callback errors gracefully', () => {
      const errorCallback = vi.fn(() => {
        throw new Error('Callback error');
      });

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      tracker.onProgress(errorCallback);
      tracker.onProgress(mockCallback);

      tracker.update({ renderedFrames: 10 });

      expect(consoleError).toHaveBeenCalled();
      expect(mockCallback).toHaveBeenCalled();

      consoleError.mockRestore();
    });
  });

  describe('setProgress', () => {
    it('should set complete progress object', () => {
      const progress: RenderProgress = {
        renderedFrames: 500,
        totalFrames: 1000,
        percent: 50,
        timeElapsed: 30000,
        timeRemaining: 30000,
        fps: 16.7,
        stage: 'rendering' as RenderStage,
      };

      tracker.setProgress(progress);

      expect(tracker.getCurrentProgress()).toEqual(progress);
    });
  });

  describe('getCurrentProgress', () => {
    it('should return null initially', () => {
      expect(tracker.getCurrentProgress()).toBeNull();
    });

    it('should return current progress after update', () => {
      tracker.update({ renderedFrames: 100 });
      expect(tracker.getCurrentProgress()).not.toBeNull();
    });
  });

  describe('reset', () => {
    it('should reset progress to null', () => {
      tracker.update({ renderedFrames: 100 });
      tracker.reset();

      expect(tracker.getCurrentProgress()).toBeNull();
    });
  });

  describe('clearCallbacks', () => {
    it('should clear all callbacks', () => {
      tracker.onProgress(mockCallback);
      tracker.clearCallbacks();

      tracker.update({ renderedFrames: 10 });
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('static methods', () => {
    describe('estimateTimeRemaining', () => {
      it('should estimate remaining time', () => {
        const remaining = ProgressTracker.estimateTimeRemaining(
          300,   // 300 frames done
          1000,  // 1000 total
          30000  // 30 seconds elapsed
        );

        // 30s for 300 frames = 100ms per frame
        // 700 frames remaining = 70000ms
        expect(remaining).toBe(70000);
      });

      it('should return 0 for zero rendered frames', () => {
        const remaining = ProgressTracker.estimateTimeRemaining(0, 1000, 0);
        expect(remaining).toBe(0);
      });

      it('should return 0 when completed', () => {
        const remaining = ProgressTracker.estimateTimeRemaining(1000, 1000, 60000);
        expect(remaining).toBe(0);
      });
    });

    describe('calculateFPS', () => {
      it('should calculate FPS correctly', () => {
        const fps = ProgressTracker.calculateFPS(600, 10000); // 600 frames in 10s
        expect(fps).toBe(60);
      });

      it('should return 0 for zero time elapsed', () => {
        const fps = ProgressTracker.calculateFPS(0, 0);
        expect(fps).toBe(0);
      });

      it('should round to 1 decimal place', () => {
        const fps = ProgressTracker.calculateFPS(100, 6000); // ~16.67 fps
        expect(fps).toBe(16.7);
      });
    });

    describe('calculatePercent', () => {
      it('should calculate percentage correctly', () => {
        expect(ProgressTracker.calculatePercent(50, 100)).toBe(50);
        expect(ProgressTracker.calculatePercent(1, 3)).toBe(33.3);
      });

      it('should return 0 for zero total', () => {
        expect(ProgressTracker.calculatePercent(10, 0)).toBe(0);
      });
    });

    describe('formatTime', () => {
      it('should format seconds', () => {
        expect(ProgressTracker.formatTime(5000)).toBe('5s');
      });

      it('should format minutes and seconds', () => {
        expect(ProgressTracker.formatTime(125000)).toBe('2m 5s');
      });

      it('should format hours and minutes', () => {
        expect(ProgressTracker.formatTime(7325000)).toBe('2h 2m');
      });
    });

    describe('formatFileSize', () => {
      it('should format bytes', () => {
        expect(ProgressTracker.formatFileSize(512)).toBe('512.0 B');
      });

      it('should format kilobytes', () => {
        expect(ProgressTracker.formatFileSize(2048)).toBe('2.0 KB');
      });

      it('should format megabytes', () => {
        expect(ProgressTracker.formatFileSize(5242880)).toBe('5.0 MB');
      });

      it('should format gigabytes', () => {
        expect(ProgressTracker.formatFileSize(1073741824)).toBe('1.0 GB');
      });
    });

    describe('getStageName', () => {
      it('should return Chinese stage names', () => {
        expect(ProgressTracker.getStageName('bundling' as RenderStage)).toBe('打包中');
        expect(ProgressTracker.getStageName('rendering' as RenderStage)).toBe('渲染中');
        expect(ProgressTracker.getStageName('encoding' as RenderStage)).toBe('编码中');
        expect(ProgressTracker.getStageName('completed' as RenderStage)).toBe('完成');
        expect(ProgressTracker.getStageName('failed' as RenderStage)).toBe('失败');
      });
    });

    describe('getStageProgressRange', () => {
      it('should return correct ranges for each stage', () => {
        expect(ProgressTracker.getStageProgressRange('bundling' as RenderStage)).toEqual([0, 10]);
        expect(ProgressTracker.getStageProgressRange('rendering' as RenderStage)).toEqual([10, 80]);
        expect(ProgressTracker.getStageProgressRange('encoding' as RenderStage)).toEqual([80, 95]);
        expect(ProgressTracker.getStageProgressRange('finalizing' as RenderStage)).toEqual([95, 100]);
        expect(ProgressTracker.getStageProgressRange('completed' as RenderStage)).toEqual([100, 100]);
      });
    });

    describe('calculateOverallProgress', () => {
      it('should calculate overall progress for bundling stage', () => {
        // 50% through bundling (0-10% range) = 5% overall
        const progress = ProgressTracker.calculateOverallProgress('bundling' as RenderStage, 50);
        expect(progress).toBe(5);
      });

      it('should calculate overall progress for rendering stage', () => {
        // 50% through rendering (10-80% range) = 45% overall
        const progress = ProgressTracker.calculateOverallProgress('rendering' as RenderStage, 50);
        expect(progress).toBe(45);
      });

      it('should return 100 for completed stage', () => {
        const progress = ProgressTracker.calculateOverallProgress('completed' as RenderStage, 100);
        expect(progress).toBe(100);
      });
    });
  });

  describe('constructor with options', () => {
    it('should accept initial callback in options', () => {
      const tracker = new ProgressTracker({ onProgress: mockCallback });
      tracker.update({ renderedFrames: 10 });

      expect(mockCallback).toHaveBeenCalled();
    });

    it('should respect custom update interval', () => {
      const tracker = new ProgressTracker({ updateInterval: 1000 });
      tracker.onProgress(mockCallback);

      tracker.update({ renderedFrames: 1 });
      tracker.update({ renderedFrames: 2 });

      // Should throttle with 1000ms interval
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });
  });
});
