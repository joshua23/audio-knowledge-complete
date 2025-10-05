/**
 * timing-calculator.ts 单元测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  TimingCalculator,
  calculateTotalFrames,
  calculateFrameTimings,
  validateTimeline
} from '../../../src/remotion-bridge/timing-calculator';
import type { Chapter } from '../../../src/types/video.types';
import type { RemotionChapter } from '../../../src/remotion-bridge/data-converter';
import type { FrameTiming } from '../../../src/remotion-bridge/timing-calculator';

describe('TimingCalculator', () => {
  let calculator: TimingCalculator;
  let mockChapters: Chapter[];

  beforeEach(() => {
    calculator = new TimingCalculator();

    mockChapters = [
      {
        id: 'ch1',
        title: 'Chapter 1',
        content: 'Content 1',
        duration: 5,
        narration: 'Narration 1'
      },
      {
        id: 'ch2',
        title: 'Chapter 2',
        content: 'Content 2',
        duration: 10,
        narration: 'Narration 2'
      },
      {
        id: 'ch3',
        title: 'Chapter 3',
        content: 'Content 3',
        duration: 3,
        narration: 'Narration 3'
      }
    ];
  });

  describe('calculateTotalFrames', () => {
    it('should calculate total frames correctly', () => {
      const totalFrames = calculator.calculateTotalFrames(mockChapters);

      // (5 + 10 + 3) * 60 = 1080 frames
      expect(totalFrames).toBe(1080);
    });

    it('should handle empty chapters array', () => {
      const totalFrames = calculator.calculateTotalFrames([]);
      expect(totalFrames).toBe(0);
    });

    it('should use default duration for chapters without duration', () => {
      const chaptersWithoutDuration: Chapter[] = [
        { ...mockChapters[0], duration: 0 },
        { ...mockChapters[1], duration: undefined as any }
      ];

      const totalFrames = calculator.calculateTotalFrames(chaptersWithoutDuration);

      // 2 chapters * 10 seconds (default) * 60 fps = 1200 frames
      expect(totalFrames).toBe(1200);
    });

    it('should include transition duration when configured', () => {
      const calculatorWithTransition = new TimingCalculator({
        transitionDuration: 0.5 // 0.5 second transition
      });

      const totalFrames = calculatorWithTransition.calculateTotalFrames(mockChapters);

      // (5 + 10 + 3) * 60 + (0.5 * 60 * 2 transitions) = 1080 + 60 = 1140
      expect(totalFrames).toBe(1140);
    });

    it('should handle custom fps', () => {
      const calculator30fps = new TimingCalculator({ fps: 30 });
      const totalFrames = calculator30fps.calculateTotalFrames(mockChapters);

      // (5 + 10 + 3) * 30 = 540 frames
      expect(totalFrames).toBe(540);
    });
  });

  describe('calculateFrameTimings', () => {
    it('should calculate frame timings correctly', () => {
      const timings = calculator.calculateFrameTimings(mockChapters);

      expect(timings).toHaveLength(3);

      // Chapter 1
      expect(timings[0].chapterId).toBe('ch1');
      expect(timings[0].startFrame).toBe(0);
      expect(timings[0].endFrame).toBe(300);
      expect(timings[0].durationInFrames).toBe(300);
      expect(timings[0].startTime).toBe(0);
      expect(timings[0].endTime).toBe(5);
      expect(timings[0].duration).toBe(5);

      // Chapter 2
      expect(timings[1].startFrame).toBe(300);
      expect(timings[1].endFrame).toBe(900);
      expect(timings[1].durationInFrames).toBe(600);

      // Chapter 3
      expect(timings[2].startFrame).toBe(900);
      expect(timings[2].endFrame).toBe(1080);
      expect(timings[2].durationInFrames).toBe(180);
    });

    it('should handle chapters without IDs', () => {
      const chaptersWithoutIds: Chapter[] = [
        { ...mockChapters[0], id: '' },
        { ...mockChapters[1], id: undefined as any }
      ];

      const timings = calculator.calculateFrameTimings(chaptersWithoutIds);

      expect(timings[0].chapterId).toBe('chapter-1');
      expect(timings[1].chapterId).toBe('chapter-2');
    });

    it('should include transition gaps', () => {
      const calculatorWithTransition = new TimingCalculator({
        transitionDuration: 1 // 1 second transition
      });

      const timings = calculatorWithTransition.calculateFrameTimings(mockChapters);

      // Chapter 1: 0-300
      expect(timings[0].startFrame).toBe(0);
      expect(timings[0].endFrame).toBe(300);

      // Chapter 2: 360-960 (with 60 frame gap)
      expect(timings[1].startFrame).toBe(360);
      expect(timings[1].endFrame).toBe(960);

      // Chapter 3: 1020-1200 (with 60 frame gap)
      expect(timings[2].startFrame).toBe(1020);
      expect(timings[2].endFrame).toBe(1200);
    });
  });

  describe('validateTimeline', () => {
    it('should validate continuous timeline', () => {
      const timings = calculator.calculateFrameTimings(mockChapters);
      const timeline = calculator.validateTimeline(timings);

      expect(timeline.isValid).toBe(true);
      expect(timeline.gaps).toHaveLength(0);
      expect(timeline.overlaps).toHaveLength(0);
      expect(timeline.totalFrames).toBe(1080);
      expect(timeline.totalDuration).toBe(18);
    });

    it('should detect timeline gaps', () => {
      const timings: FrameTiming[] = [
        {
          chapterId: 'ch1',
          chapterIndex: 0,
          startFrame: 0,
          endFrame: 300,
          durationInFrames: 300,
          startTime: 0,
          endTime: 5,
          duration: 5
        },
        {
          chapterId: 'ch2',
          chapterIndex: 1,
          startFrame: 350, // Gap of 50 frames
          endFrame: 950,
          durationInFrames: 600,
          startTime: 5.83,
          endTime: 15.83,
          duration: 10
        }
      ];

      const timeline = calculator.validateTimeline(timings);

      expect(timeline.isValid).toBe(false);
      expect(timeline.gaps).toHaveLength(1);
      expect(timeline.gaps[0].gapFrames).toBe(50);
      expect(timeline.gaps[0].gapDuration).toBeCloseTo(0.833, 2);
    });

    it('should detect timeline overlaps', () => {
      const timings: FrameTiming[] = [
        {
          chapterId: 'ch1',
          chapterIndex: 0,
          startFrame: 0,
          endFrame: 300,
          durationInFrames: 300,
          startTime: 0,
          endTime: 5,
          duration: 5
        },
        {
          chapterId: 'ch2',
          chapterIndex: 1,
          startFrame: 250, // Overlap of 50 frames
          endFrame: 850,
          durationInFrames: 600,
          startTime: 4.17,
          endTime: 14.17,
          duration: 10
        }
      ];

      const timeline = calculator.validateTimeline(timings);

      expect(timeline.isValid).toBe(false);
      expect(timeline.overlaps).toHaveLength(1);
      expect(timeline.overlaps[0].overlapFrames).toBe(50);
      expect(timeline.overlaps[0].overlapDuration).toBeCloseTo(0.833, 2);
    });
  });

  describe('Frame/Time conversions', () => {
    it('should convert seconds to frames', () => {
      expect(calculator.secondsToFrames(1)).toBe(60);
      expect(calculator.secondsToFrames(2.5)).toBe(150);
      expect(calculator.secondsToFrames(0.5)).toBe(30);
    });

    it('should convert frames to seconds', () => {
      expect(calculator.framesToSeconds(60)).toBe(1);
      expect(calculator.framesToSeconds(150)).toBe(2.5);
      expect(calculator.framesToSeconds(30)).toBe(0.5);
    });

    it('should handle custom fps in conversions', () => {
      const calculator24fps = new TimingCalculator({ fps: 24 });
      expect(calculator24fps.secondsToFrames(1)).toBe(24);
      expect(calculator24fps.framesToSeconds(24)).toBe(1);
    });
  });

  describe('Timecode conversions', () => {
    it('should convert frame to timecode', () => {
      expect(calculator.frameToTimecode(0)).toBe('00:00:00:00');
      expect(calculator.frameToTimecode(60)).toBe('00:00:01:00');
      expect(calculator.frameToTimecode(3661)).toBe('00:01:01:01');
      expect(calculator.frameToTimecode(216059)).toBe('01:00:00:59');
    });

    it('should parse timecode to frame', () => {
      expect(calculator.timecodeToFrame('00:00:00:00')).toBe(0);
      expect(calculator.timecodeToFrame('00:00:01:00')).toBe(60);
      expect(calculator.timecodeToFrame('00:01:01:01')).toBe(3661);
      expect(calculator.timecodeToFrame('01:00:00:59')).toBe(216059);
    });

    it('should throw error for invalid timecode format', () => {
      expect(() => calculator.timecodeToFrame('1:2:3')).toThrow('Invalid timecode format');
      expect(() => calculator.timecodeToFrame('invalid')).toThrow();
    });
  });

  describe('optimizeChapterDurations', () => {
    it('should optimize durations within range', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const chapters: Chapter[] = [
        { ...mockChapters[0], duration: 0.5 }, // Below min
        { ...mockChapters[1], duration: 700 }, // Above max
        { ...mockChapters[2], duration: 5 } // Normal
      ];

      const optimized = calculator.optimizeChapterDurations(chapters);

      expect(optimized[0].duration).toBe(1); // Min duration
      expect(optimized[1].duration).toBe(600); // Max duration
      expect(optimized[2].duration).toBe(5); // Unchanged

      expect(consoleSpy).toHaveBeenCalledTimes(2);
      consoleSpy.mockRestore();
    });
  });

  describe('createUniformTimeline', () => {
    it('should create evenly distributed timeline', () => {
      const timings = calculator.createUniformTimeline(4, 20);

      expect(timings).toHaveLength(4);

      timings.forEach((timing, index) => {
        expect(timing.chapterId).toBe(`chapter-${index + 1}`);
        expect(timing.duration).toBe(5);
        expect(timing.durationInFrames).toBe(300);
        expect(timing.startFrame).toBe(index * 300);
      });
    });

    it('should handle edge cases', () => {
      expect(calculator.createUniformTimeline(0, 10)).toHaveLength(0);
      expect(calculator.createUniformTimeline(5, 0)).toHaveLength(0);
      expect(calculator.createUniformTimeline(-1, 10)).toHaveLength(0);
    });
  });

  describe('adjustTimelineGaps', () => {
    it('should eliminate gaps in timeline', () => {
      const gappyTimings: FrameTiming[] = [
        {
          chapterId: 'ch1',
          chapterIndex: 0,
          startFrame: 0,
          endFrame: 300,
          durationInFrames: 300,
          startTime: 0,
          endTime: 5,
          duration: 5
        },
        {
          chapterId: 'ch2',
          chapterIndex: 1,
          startFrame: 400, // 100 frame gap
          endFrame: 1000,
          durationInFrames: 600,
          startTime: 6.67,
          endTime: 16.67,
          duration: 10
        }
      ];

      const adjusted = calculator.adjustTimelineGaps(gappyTimings);

      expect(adjusted[0].startFrame).toBe(0);
      expect(adjusted[0].endFrame).toBe(300);
      expect(adjusted[1].startFrame).toBe(300); // No gap
      expect(adjusted[1].endFrame).toBe(900);
    });
  });

  describe('fromRemotionChapters', () => {
    it('should create timeline from Remotion chapters', () => {
      const remotionChapters: RemotionChapter[] = [
        {
          id: 'ch1',
          title: 'Chapter 1',
          content: 'Content',
          narration: 'Narration',
          startFrame: 0,
          durationInFrames: 300,
          endFrame: 300,
          sequence: 0
        },
        {
          id: 'ch2',
          title: 'Chapter 2',
          content: 'Content',
          narration: 'Narration',
          startFrame: 300,
          durationInFrames: 600,
          endFrame: 900,
          sequence: 1
        }
      ];

      const timeline = calculator.fromRemotionChapters(remotionChapters);

      expect(timeline.chapters).toHaveLength(2);
      expect(timeline.isValid).toBe(true);
      expect(timeline.totalFrames).toBe(900);
      expect(timeline.totalDuration).toBe(15);
    });
  });

  describe('calculateProgress', () => {
    it('should calculate progress percentage', () => {
      expect(calculator.calculateProgress(0, 1000)).toBe(0);
      expect(calculator.calculateProgress(500, 1000)).toBe(50);
      expect(calculator.calculateProgress(1000, 1000)).toBe(100);
    });

    it('should clamp progress between 0 and 100', () => {
      expect(calculator.calculateProgress(-100, 1000)).toBe(0);
      expect(calculator.calculateProgress(1500, 1000)).toBe(100);
    });

    it('should handle zero total frames', () => {
      expect(calculator.calculateProgress(50, 0)).toBe(0);
    });
  });

  describe('findChapterAtFrame', () => {
    it('should find correct chapter for given frame', () => {
      const timings = calculator.calculateFrameTimings(mockChapters);

      expect(calculator.findChapterAtFrame(0, timings)).toBe(0);
      expect(calculator.findChapterAtFrame(150, timings)).toBe(0);
      expect(calculator.findChapterAtFrame(300, timings)).toBe(1);
      expect(calculator.findChapterAtFrame(600, timings)).toBe(1);
      expect(calculator.findChapterAtFrame(900, timings)).toBe(2);
      expect(calculator.findChapterAtFrame(1000, timings)).toBe(2);
    });

    it('should return -1 for frame outside any chapter', () => {
      const timings = calculator.calculateFrameTimings(mockChapters);

      expect(calculator.findChapterAtFrame(-1, timings)).toBe(-1);
      expect(calculator.findChapterAtFrame(1080, timings)).toBe(-1);
    });
  });

  describe('Configuration management', () => {
    it('should get configuration', () => {
      const config = calculator.getConfig();

      expect(config.fps).toBe(60);
      expect(config.defaultChapterDuration).toBe(10);
      expect(config.minChapterDuration).toBe(1);
      expect(config.maxChapterDuration).toBe(600);
      expect(config.transitionDuration).toBe(0);
    });

    it('should update configuration', () => {
      calculator.updateConfig({
        fps: 30,
        defaultChapterDuration: 15,
        transitionDuration: 0.5
      });

      const config = calculator.getConfig();

      expect(config.fps).toBe(30);
      expect(config.defaultChapterDuration).toBe(15);
      expect(config.transitionDuration).toBe(0.5);
    });
  });

  describe('Utility functions', () => {
    it('calculateTotalFrames utility should work', () => {
      const totalFrames = calculateTotalFrames(mockChapters, 30);
      expect(totalFrames).toBe(540); // (5 + 10 + 3) * 30
    });

    it('calculateFrameTimings utility should work', () => {
      const timings = calculateFrameTimings(mockChapters, 30);
      expect(timings).toHaveLength(3);
      expect(timings[0].durationInFrames).toBe(150); // 5 * 30
    });

    it('validateTimeline utility should work', () => {
      const timings = calculateFrameTimings(mockChapters);
      const timeline = validateTimeline(timings);
      expect(timeline.isValid).toBe(true);
    });
  });
});