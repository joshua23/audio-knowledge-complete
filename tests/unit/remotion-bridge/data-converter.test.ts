/**
 * data-converter.ts 单元测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { DataConverter, toRemotionProps, toRemotionChapters } from '../../../src/remotion-bridge/data-converter';
import type { VideoProject, Chapter } from '../../../src/types/video.types';

describe('DataConverter', () => {
  let converter: DataConverter;
  let mockProject: VideoProject;
  let mockChapters: Chapter[];

  beforeEach(() => {
    converter = new DataConverter();

    // 创建模拟数据
    mockChapters = [
      {
        id: 'ch1',
        title: 'Introduction',
        content: 'Welcome to our video',
        duration: 5,
        narration: 'This is the introduction narration',
        audioUrl: '/audio/ch1.mp3'
      },
      {
        id: 'ch2',
        title: 'Main Content',
        content: 'This is the main content of the video',
        duration: 10,
        narration: 'Main content narration',
        audioUrl: '/audio/ch2.mp3'
      },
      {
        id: 'ch3',
        title: 'Conclusion',
        content: 'Thank you for watching',
        duration: 3,
        narration: 'Conclusion narration',
        audioUrl: '/audio/ch3.mp3'
      }
    ];

    mockProject = {
      id: 'project-1',
      title: 'Test Video Project',
      description: 'A test project for unit testing',
      chapters: mockChapters,
      totalDuration: 18,
      backgroundMusic: '/audio/bg-music.mp3',
      logoUrl: '/images/logo.png',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-02'),
      status: 'ready'
    };
  });

  describe('toRemotionProps', () => {
    it('should correctly convert valid project data', () => {
      const result = converter.toRemotionProps(mockProject);

      expect(result).toBeDefined();
      expect(result.title).toBe('Test Video Project');
      expect(result.chapters).toHaveLength(3);
      expect(result.fps).toBe(60);
      expect(result.width).toBe(1920);
      expect(result.height).toBe(1080);
      expect(result.backgroundMusic).toBe('/audio/bg-music.mp3');
      expect(result.logoUrl).toBe('/images/logo.png');
      expect(result.theme).toBeDefined();
    });

    it('should calculate correct frame timings', () => {
      const result = converter.toRemotionProps(mockProject);

      // Chapter 1: 5 seconds = 300 frames
      expect(result.chapters[0].startFrame).toBe(0);
      expect(result.chapters[0].durationInFrames).toBe(300);
      expect(result.chapters[0].endFrame).toBe(300);

      // Chapter 2: 10 seconds = 600 frames
      expect(result.chapters[1].startFrame).toBe(300);
      expect(result.chapters[1].durationInFrames).toBe(600);
      expect(result.chapters[1].endFrame).toBe(900);

      // Chapter 3: 3 seconds = 180 frames
      expect(result.chapters[2].startFrame).toBe(900);
      expect(result.chapters[2].durationInFrames).toBe(180);
      expect(result.chapters[2].endFrame).toBe(1080);

      // Total: 18 seconds = 1080 frames
      expect(result.totalDurationInFrames).toBe(1080);
    });

    it('should throw error for invalid project data', () => {
      const invalidProject = {
        ...mockProject,
        title: '',
        chapters: []
      };

      expect(() => converter.toRemotionProps(invalidProject)).toThrow();
    });

    it('should handle missing optional fields with defaults', () => {
      const minimalProject: VideoProject = {
        id: 'minimal',
        title: 'Minimal Project',
        chapters: [{
          id: 'ch1',
          title: 'Chapter 1',
          content: 'Content',
          duration: 5,
          narration: 'Narration'
        }],
        totalDuration: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'draft'
      };

      const result = converter.toRemotionProps(minimalProject);

      expect(result.backgroundMusic).toBeUndefined();
      expect(result.logoUrl).toBeUndefined();
      expect(result.theme).toBeDefined();
    });

    it('should sanitize text fields', () => {
      const projectWithDirtyText: VideoProject = {
        ...mockProject,
        title: '  Test   Video   Project  ',
        chapters: [{
          id: 'ch1',
          title: '  Chapter   Title  ',
          content: '  Content   with   spaces  ',
          duration: 5,
          narration: '  Narration  '
        }]
      };

      const result = converter.toRemotionProps(projectWithDirtyText);

      expect(result.title).toBe('Test Video Project');
      expect(result.chapters[0].title).toBe('Chapter Title');
      expect(result.chapters[0].content).toBe('Content with spaces');
      expect(result.chapters[0].narration).toBe('Narration');
    });
  });

  describe('toRemotionChapters', () => {
    it('should convert chapters array correctly', () => {
      const result = converter.toRemotionChapters(mockChapters);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe('ch1');
      expect(result[0].title).toBe('Introduction');
      expect(result[0].sequence).toBe(0);
      expect(result[1].sequence).toBe(1);
      expect(result[2].sequence).toBe(2);
    });

    it('should handle chapters without IDs', () => {
      const chaptersWithoutIds: Chapter[] = [
        {
          id: '',
          title: 'Chapter 1',
          content: 'Content 1',
          duration: 5,
          narration: 'Narration 1'
        },
        {
          id: '',
          title: 'Chapter 2',
          content: 'Content 2',
          duration: 5,
          narration: 'Narration 2'
        }
      ];

      const result = converter.toRemotionChapters(chaptersWithoutIds);

      expect(result[0].id).toBe('chapter-1');
      expect(result[1].id).toBe('chapter-2');
    });

    it('should use default duration for chapters without duration', () => {
      const chaptersWithoutDuration: Chapter[] = [{
        id: 'ch1',
        title: 'Chapter',
        content: 'Content',
        duration: 0, // Invalid duration
        narration: 'Narration'
      }];

      const customConverter = new DataConverter({ defaultChapterDuration: 15 });
      const result = customConverter.toRemotionChapters(chaptersWithoutDuration);

      expect(result[0].durationInFrames).toBe(900); // 15 seconds * 60 fps
    });

    it('should throw error for empty chapters array', () => {
      expect(() => converter.toRemotionChapters([])).toThrow('At least one chapter is required');
    });

    it('should maintain timeline continuity', () => {
      const result = converter.toRemotionChapters(mockChapters);

      for (let i = 1; i < result.length; i++) {
        expect(result[i].startFrame).toBe(result[i - 1].endFrame);
      }
    });
  });

  describe('cleanData', () => {
    it('should clean nested object data', () => {
      const dirtyData = {
        title: '  Dirty Title  ',
        nested: {
          text: '  Nested   Text  ',
          array: [
            { content: '  Array   Item  ' }
          ]
        }
      };

      const result = converter.cleanData(dirtyData);

      expect(result.title).toBe('Dirty Title');
      expect(result.nested.text).toBe('Nested Text');
      expect(result.nested.array[0].content).toBe('Array Item');
    });

    it('should preserve data immutability', () => {
      const originalData = { title: 'Original' };
      const cleanedData = converter.cleanData(originalData);

      cleanedData.title = 'Modified';
      expect(originalData.title).toBe('Original');
    });
  });

  describe('Frame and time conversions', () => {
    it('should convert seconds to frames correctly', () => {
      expect(converter.secondsToFrames(1)).toBe(60);
      expect(converter.secondsToFrames(2.5)).toBe(150);
      expect(converter.secondsToFrames(0.5)).toBe(30);
    });

    it('should convert frames to seconds correctly', () => {
      expect(converter.framesToSeconds(60)).toBe(1);
      expect(converter.framesToSeconds(150)).toBe(2.5);
      expect(converter.framesToSeconds(30)).toBe(0.5);
    });

    it('should handle custom fps', () => {
      const converter30fps = new DataConverter({ fps: 30 });
      expect(converter30fps.secondsToFrames(1)).toBe(30);
      expect(converter30fps.framesToSeconds(30)).toBe(1);
    });
  });

  describe('validateRemotionProps', () => {
    it('should validate correct props', () => {
      const props = converter.toRemotionProps(mockProject);
      const validation = converter.validateRemotionProps(props);

      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect timeline discontinuity', () => {
      const props = converter.toRemotionProps(mockProject);
      // Manually break timeline
      props.chapters[1].startFrame = 350; // Should be 300

      const validation = converter.validateRemotionProps(props);

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Chapter 2 has discontinuous timeline');
    });

    it('should detect invalid values', () => {
      const props = converter.toRemotionProps(mockProject);
      props.title = '';
      props.fps = 0;
      props.width = -1;

      const validation = converter.validateRemotionProps(props);

      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });

  describe('batchConvert', () => {
    it('should convert multiple projects', () => {
      const projects = [mockProject, { ...mockProject, id: 'project-2' }];
      const results = converter.batchConvert(projects);

      expect(results).toHaveLength(2);
      expect(results[0].title).toBe('Test Video Project');
      expect(results[1].title).toBe('Test Video Project');
    });

    it('should throw error if any project fails', () => {
      const projects = [
        mockProject,
        { ...mockProject, chapters: [] } // Invalid project
      ];

      expect(() => converter.batchConvert(projects)).toThrow();
    });
  });

  describe('Configuration management', () => {
    it('should get current options', () => {
      const options = converter.getOptions();

      expect(options.fps).toBe(60);
      expect(options.width).toBe(1920);
      expect(options.height).toBe(1080);
      expect(options.defaultChapterDuration).toBe(10);
    });

    it('should update options', () => {
      converter.updateOptions({ fps: 30, width: 1280 });
      const options = converter.getOptions();

      expect(options.fps).toBe(30);
      expect(options.width).toBe(1280);
      expect(options.height).toBe(1080); // Unchanged
    });
  });

  describe('Utility functions', () => {
    it('toRemotionProps utility should work', () => {
      const result = toRemotionProps(mockProject, { fps: 30 });

      expect(result).toBeDefined();
      expect(result.fps).toBe(30);
    });

    it('toRemotionChapters utility should work', () => {
      const result = toRemotionChapters(mockChapters, { fps: 30 });

      expect(result).toHaveLength(3);
      expect(result[0].durationInFrames).toBe(150); // 5 seconds * 30 fps
    });
  });
});