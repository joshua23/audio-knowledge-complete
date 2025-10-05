/**
 * props-builder.ts 单元测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PropsBuilder, buildProps, buildPreviewProps } from '../../../src/remotion-bridge/props-builder';
import type { VideoProject } from '../../../src/types/video.types';

describe('PropsBuilder', () => {
  let builder: PropsBuilder;
  let mockProject: VideoProject;

  beforeEach(() => {
    builder = new PropsBuilder();

    mockProject = {
      id: 'test-project',
      title: 'Test Video Project',
      description: 'Test description',
      chapters: [
        {
          id: 'ch1',
          title: 'Chapter 1',
          content: 'Content 1',
          duration: 5,
          narration: 'Narration 1',
          audioUrl: '/audio/ch1.mp3'
        },
        {
          id: 'ch2',
          title: 'Chapter 2',
          content: 'Content 2',
          duration: 10,
          narration: 'Narration 2',
          audioUrl: '/audio/ch2.mp3'
        }
      ],
      totalDuration: 15,
      backgroundMusic: '/audio/bg-music.mp3',
      logoUrl: '/images/logo.png',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-02'),
      status: 'ready'
    };
  });

  describe('build', () => {
    it('should build complete Remotion Props', () => {
      const props = builder.build(mockProject);

      expect(props).toBeDefined();
      expect(props.title).toBe('Test Video Project');
      expect(props.chapters).toHaveLength(2);
      expect(props.fps).toBe(60);
      expect(props.width).toBe(1920);
      expect(props.height).toBe(1080);
    });

    it('should include audio configuration', () => {
      const props = builder.build(mockProject);

      expect(props.audioConfig).toBeDefined();
      expect(props.audioConfig.backgroundMusicVolume).toBe(0.2);
      expect(props.audioConfig.narrationVolume).toBe(1.0);
      expect(props.audioConfig.fadeInDuration).toBe(1.0);
      expect(props.audioConfig.fadeOutDuration).toBe(1.0);
    });

    it('should include subtitle configuration when enabled', () => {
      const props = builder.build(mockProject);

      expect(props.subtitleConfig).toBeDefined();
      expect(props.subtitleConfig?.enabled).toBe(true);
      expect(props.subtitleConfig?.style).toBeDefined();
      expect(props.subtitleConfig?.style.position).toBe('bottom');
    });

    it('should include logo configuration when logo URL exists', () => {
      const props = builder.build(mockProject);

      expect(props.logoConfig).toBeDefined();
      expect(props.logoConfig?.url).toBe('/images/logo.png');
      expect(props.logoConfig?.position).toBe('bottom-right');
      expect(props.logoConfig?.opacity).toBe(0.8);
      expect(props.logoConfig?.scale).toBe(1.0);
    });

    it('should not include logo configuration when no logo URL', () => {
      const projectWithoutLogo = { ...mockProject, logoUrl: undefined };
      const props = builder.build(projectWithoutLogo);

      expect(props.logoConfig).toBeUndefined();
    });

    it('should include animation configuration', () => {
      const props = builder.build(mockProject);

      expect(props.animationConfig).toBeDefined();
      expect(props.animationConfig.transitionDuration).toBe(0.5);
      expect(props.animationConfig.springConfig).toBeDefined();
      expect(props.animationConfig.springConfig.damping).toBe(26);
    });

    it('should include metadata', () => {
      const props = builder.build(mockProject);

      expect(props.metadata).toBeDefined();
      expect(props.metadata.projectId).toBe('test-project');
      expect(props.metadata.version).toBe('1.0.0');
      expect(props.metadata.createdAt).toBe('2025-01-01T00:00:00.000Z');
      expect(props.metadata.updatedAt).toBe('2025-01-02T00:00:00.000Z');
    });

    it('should apply custom theme when useDefaultTheme is false', () => {
      const customBuilder = new PropsBuilder({
        useDefaultTheme: false,
        customTheme: {
          primaryColor: '#ff0000',
          secondaryColor: '#00ff00',
          backgroundColor: '#0000ff',
          textColor: '#ffffff',
          fontFamily: 'Arial'
        }
      });

      const props = customBuilder.build(mockProject);

      expect(props.theme?.primaryColor).toBe('#ff0000');
      expect(props.theme?.secondaryColor).toBe('#00ff00');
      expect(props.theme?.backgroundColor).toBe('#0000ff');
    });
  });

  describe('assemble', () => {
    it('should merge additional props', () => {
      const additionalProps = {
        customField: 'custom value',
        extraData: { key: 'value' }
      };

      const props = builder.assemble(mockProject, additionalProps);

      expect((props as any).customField).toBe('custom value');
      expect((props as any).extraData).toEqual({ key: 'value' });
    });

    it('should handle edge cases in project data', () => {
      const edgeCaseProject: VideoProject = {
        ...mockProject,
        chapters: [{
          id: '',
          title: 'Chapter',
          content: 'Content',
          duration: 5,
          narration: ''
        }]
      };

      const props = builder.assemble(edgeCaseProject);

      expect(props.chapters[0].id).toBe('chapter-1');
      expect(props.chapters[0].narration).toBe('Content'); // Empty narration falls back to content
    });
  });

  describe('addDefaults', () => {
    it('should add default values to partial props', () => {
      const partialProps = {
        title: 'Partial Title',
        chapters: []
      };

      const completeProps = builder.addDefaults(partialProps);

      expect(completeProps.fps).toBe(60);
      expect(completeProps.width).toBe(1920);
      expect(completeProps.height).toBe(1080);
      expect(completeProps.audioConfig).toBeDefined();
      expect(completeProps.animationConfig).toBeDefined();
      expect(completeProps.metadata).toBeDefined();
    });

    it('should not override existing values', () => {
      const partialProps = {
        fps: 30,
        width: 1280,
        title: 'Test'
      };

      const completeProps = builder.addDefaults(partialProps);

      expect(completeProps.fps).toBe(30);
      expect(completeProps.width).toBe(1280);
      expect(completeProps.title).toBe('Test');
    });
  });

  describe('buildPreviewProps', () => {
    it('should create simplified preview props', () => {
      const bigProject: VideoProject = {
        ...mockProject,
        chapters: [
          ...mockProject.chapters,
          { id: 'ch3', title: 'Chapter 3', content: 'Content 3', duration: 5, narration: 'Narration 3' },
          { id: 'ch4', title: 'Chapter 4', content: 'Content 4', duration: 5, narration: 'Narration 4' },
          { id: 'ch5', title: 'Chapter 5', content: 'Content 5', duration: 5, narration: 'Narration 5' }
        ]
      };

      const previewProps = builder.buildPreviewProps(bigProject);

      expect(previewProps.chapters).toHaveLength(3); // Only first 3 chapters
      expect(previewProps.width).toBe(960); // Half of 1920
      expect(previewProps.height).toBe(540); // Half of 1080
      expect(previewProps.audioConfig?.backgroundMusicVolume).toBe(0); // Muted
    });

    it('should calculate correct preview duration', () => {
      const previewProps = builder.buildPreviewProps(mockProject);

      // Should have both chapters (only 2 in mock)
      expect(previewProps.chapters).toHaveLength(2);
      expect(previewProps.totalDurationInFrames).toBe(900); // (5 + 10) * 60
    });
  });

  describe('batchBuild', () => {
    it('should build props for multiple projects', () => {
      const projects = [
        mockProject,
        { ...mockProject, id: 'project-2', title: 'Project 2' }
      ];

      const propsArray = builder.batchBuild(projects);

      expect(propsArray).toHaveLength(2);
      expect(propsArray[0].metadata.projectId).toBe('test-project');
      expect(propsArray[1].metadata.projectId).toBe('project-2');
      expect(propsArray[1].title).toBe('Project 2');
    });
  });

  describe('Configuration management', () => {
    it('should get current configuration', () => {
      const config = builder.getConfig();

      expect(config.fps).toBe(60);
      expect(config.width).toBe(1920);
      expect(config.height).toBe(1080);
      expect(config.useDefaultTheme).toBe(true);
      expect(config.backgroundMusicVolume).toBe(0.2);
    });

    it('should update configuration', () => {
      builder.updateConfig({
        fps: 30,
        backgroundMusicVolume: 0.5,
        includeSubtitles: false
      });

      const config = builder.getConfig();

      expect(config.fps).toBe(30);
      expect(config.backgroundMusicVolume).toBe(0.5);
      expect(config.includeSubtitles).toBe(false);
    });

    it('should apply updated config to new builds', () => {
      builder.updateConfig({ fps: 30, width: 1280 });
      const props = builder.build(mockProject);

      expect(props.fps).toBe(30);
      expect(props.width).toBe(1280);
    });
  });

  describe('Static methods', () => {
    it('should clone props deeply', () => {
      const props = builder.build(mockProject);
      const cloned = PropsBuilder.cloneProps(props);

      // Modify cloned
      cloned.title = 'Modified';
      cloned.chapters[0].title = 'Modified Chapter';

      // Original should remain unchanged
      expect(props.title).toBe('Test Video Project');
      expect(props.chapters[0].title).toBe('Chapter 1');
    });

    it('should merge props correctly', () => {
      const props1 = {
        title: 'Title 1',
        fps: 30,
        chapters: []
      };

      const props2 = {
        title: 'Title 2', // This should override
        width: 1280,
        chapters: [{ id: 'ch1', title: 'Chapter' }]
      };

      const merged = PropsBuilder.mergeProps(props1, props2);

      expect(merged.title).toBe('Title 2');
      expect(merged.fps).toBe(30);
      expect(merged.width).toBe(1280);
      expect(merged.chapters).toHaveLength(1);
    });
  });

  describe('Edge cases and error handling', () => {
    it('should handle project without dates', () => {
      const projectWithoutDates = {
        ...mockProject,
        createdAt: undefined,
        updatedAt: undefined
      };

      const props = builder.build(projectWithoutDates as any);

      expect(props.metadata.createdAt).toBeDefined();
      expect(props.metadata.updatedAt).toBeDefined();
    });

    it('should handle custom configuration edge cases', () => {
      const edgeBuilder = new PropsBuilder({
        fps: 120,
        width: 4096,
        height: 2160,
        backgroundMusicVolume: 0,
        narrationVolume: 2,
        logoOpacity: 0.1,
        logoScale: 2.5
      });

      const props = edgeBuilder.build(mockProject);

      expect(props.fps).toBe(120);
      expect(props.width).toBe(4096);
      expect(props.audioConfig.backgroundMusicVolume).toBe(0);
      expect(props.logoConfig?.opacity).toBe(0.1);
      expect(props.logoConfig?.scale).toBe(2.5);
    });
  });

  describe('Utility functions', () => {
    it('buildProps utility should work', () => {
      const props = buildProps(mockProject, { fps: 24 });

      expect(props).toBeDefined();
      expect(props.fps).toBe(24);
      expect(props.title).toBe('Test Video Project');
    });

    it('buildPreviewProps utility should work', () => {
      const previewProps = buildPreviewProps(mockProject, { width: 640, height: 480 });

      expect(previewProps).toBeDefined();
      expect(previewProps.width).toBe(320); // Half of 640
      expect(previewProps.height).toBe(240); // Half of 480
    });
  });
});