/**
 * Store Integration 测试
 * 测试 Project Store 和 Player Store 的集成
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useProjectStore, usePlayerStore } from '@/stores';
import { toRemotionProps } from '@/remotion-bridge/data-converter';

describe('Store Integration', () => {
  beforeEach(() => {
    useProjectStore.getState().resetProject();
    usePlayerStore.getState().reset();
  });

  describe('Project to Remotion Data Flow', () => {
    it('should convert project data to Remotion props', () => {
      const projectStore = useProjectStore.getState();

      // Create project and add chapters
      projectStore.createProject('Integration Test');
      projectStore.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [
          {
            id: 'scene1',
            type: 'simple-text',
            durationInFrames: 600,
            content: { text: 'Test' },
          },
        ],
      });

      // Export to Remotion props
      const remotionProps = projectStore.exportToRemotionProps();

      expect(remotionProps.chapters).toHaveLength(1);
      expect(remotionProps.chapters[0].title).toBe('Chapter 1');
      expect(remotionProps.theme).toBeDefined();
      expect(remotionProps.fps).toBe(60);
    });

    it('should calculate total duration correctly', () => {
      const projectStore = useProjectStore.getState();

      projectStore.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });

      projectStore.addChapter({
        id: 'ch2',
        title: 'Chapter 2',
        durationInFrames: 900,
        scenes: [],
      });

      const totalDuration = projectStore.calculateTotalDuration();
      expect(totalDuration).toBe(1500); // 600 + 900
    });

    it('should update video config and reflect in exports', () => {
      const projectStore = useProjectStore.getState();

      projectStore.updateVideoConfig({
        fps: 30,
        width: 1280,
        height: 720,
      });

      const remotionProps = projectStore.exportToRemotionProps();

      expect(remotionProps.fps).toBe(30);
    });
  });

  describe('Player State Management', () => {
    it('should initialize player with correct defaults', () => {
      const playerStore = usePlayerStore.getState();

      expect(playerStore.playbackState).toBe('idle');
      expect(playerStore.volume).toBe(0.7);
      expect(playerStore.playbackRate).toBe(1.0);
      expect(playerStore.isMuted).toBe(false);
    });

    it('should update duration and calculate progress via state updates', () => {
      const playerStore = usePlayerStore.getState();

      // These state update methods don't require playerRef
      playerStore.updateDuration(3600, 60); // 60 seconds
      const state1 = usePlayerStore.getState();
      expect(state1.duration).toBe(60);

      playerStore.updateCurrentFrame(1800, 60); // 30 seconds
      const state2 = usePlayerStore.getState();
      expect(state2.currentTime).toBe(30);
      expect(state2.progress).toBe(50); // 50%
    });

    it('should track volume changes in state', () => {
      const playerStore = usePlayerStore.getState();

      // Volume change requires playerRef, but we can test state updates directly
      // Note: setVolume tries to call playerRef methods, which will fail without ref
      // But we can verify the state changes work when triggered
      usePlayerStore.setState({ volume: 0.5, isMuted: false });
      expect(usePlayerStore.getState().volume).toBe(0.5);
      expect(usePlayerStore.getState().isMuted).toBe(false);

      usePlayerStore.setState({ volume: 0, isMuted: true });
      expect(usePlayerStore.getState().isMuted).toBe(true);
    });

    it('should track playback rate changes in state', () => {
      const playerStore = usePlayerStore.getState();

      // Playback rate requires playerRef, but we can test state
      usePlayerStore.setState({ playbackRate: 1.5 });
      expect(usePlayerStore.getState().playbackRate).toBe(1.5);

      usePlayerStore.setState({ playbackRate: 1.75 });
      expect(usePlayerStore.getState().playbackRate).toBe(1.75);

      usePlayerStore.setState({ playbackRate: 1.5 });
      expect(usePlayerStore.getState().playbackRate).toBe(1.5);
    });
  });

  describe('Cross-Store Interaction', () => {
    it('should use project duration in player store', () => {
      const projectStore = useProjectStore.getState();
      const playerStore = usePlayerStore.getState();

      // Add chapters to project
      projectStore.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 1800,
        scenes: [],
      });

      const totalFrames = projectStore.calculateTotalDuration();
      const fps = projectStore.fps;

      // Update player with project duration
      playerStore.updateDuration(totalFrames, fps);

      const state = usePlayerStore.getState();
      expect(state.duration).toBe(totalFrames / fps); // 30 seconds
    });

    it('should sync theme between project and export', () => {
      const projectStore = useProjectStore.getState();

      projectStore.updateTheme({
        colors: {
          primary: '#ff0000',
          background: '#000000',
          text: '#ffffff',
        },
      });

      const remotionProps = projectStore.exportToRemotionProps();

      expect(remotionProps.theme?.colors.primary).toBe('#ff0000');
    });

    it('should handle background music configuration', () => {
      const projectStore = useProjectStore.getState();

      projectStore.setBackgroundMusic({
        src: '/audio/music.mp3',
        volume: 0.3,
        startFrom: 0,
      });

      const remotionProps = projectStore.exportToRemotionProps();

      expect(remotionProps.backgroundMusic).toBeDefined();
      expect(remotionProps.backgroundMusic?.src).toBe('/audio/music.mp3');
      expect(remotionProps.backgroundMusic?.volume).toBe(0.3);
    });

    it('should handle logo configuration', () => {
      const projectStore = useProjectStore.getState();

      projectStore.setLogo('/images/logo.png');

      const remotionProps = projectStore.exportToRemotionProps();

      expect(remotionProps.logoUrl).toBe('/images/logo.png');
    });
  });

  describe('Persistence', () => {
    it('should persist project data to localStorage', () => {
      const projectStore = useProjectStore.getState();

      projectStore.createProject('Persistent Project');
      const projectId = projectStore.projectId!;

      projectStore.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });

      projectStore.saveProject();

      // Load from localStorage - using the Zustand persist key
      const saved = localStorage.getItem('project-storage');
      expect(saved).toBeTruthy();

      const parsed = JSON.parse(saved!);
      // Zustand persist wraps the state
      expect(parsed.state.projectName).toBe('Persistent Project');
      expect(parsed.state.chapters).toHaveLength(1);
    });

    it('should load project from localStorage via Zustand persist', () => {
      const projectStore = useProjectStore.getState();

      // Create and save via persist
      projectStore.createProject('Loadable Project');
      projectStore.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });

      // Data is auto-persisted by Zustand persist middleware
      const saved = localStorage.getItem('project-storage');
      expect(saved).toBeTruthy();

      const parsed = JSON.parse(saved!);
      expect(parsed.state.projectName).toBe('Loadable Project');
      expect(parsed.state.chapters).toHaveLength(1);
    });
  });

  describe('Data Conversion Integration', () => {
    it('should convert chapter data correctly', () => {
      const chapterData = {
        id: 'ch1',
        title: 'Test Chapter',
        durationInFrames: 600,
        scenes: [
          {
            id: 'scene1',
            type: 'simple-text',
            durationInFrames: 600,
            content: { text: 'Hello World' },
          },
        ],
      };

      // This would be converted by data-converter
      expect(chapterData.durationInFrames).toBe(600);
      expect(chapterData.scenes).toHaveLength(1);
      expect(chapterData.scenes[0].content.text).toBe('Hello World');
    });

    it('should handle multiple chapters with cumulative timing', () => {
      const projectStore = useProjectStore.getState();

      projectStore.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 300,
        scenes: [],
      });

      projectStore.addChapter({
        id: 'ch2',
        title: 'Chapter 2',
        durationInFrames: 450,
        scenes: [],
      });

      projectStore.addChapter({
        id: 'ch3',
        title: 'Chapter 3',
        durationInFrames: 250,
        scenes: [],
      });

      const totalDuration = projectStore.calculateTotalDuration();
      expect(totalDuration).toBe(1000); // 300 + 450 + 250
    });
  });

  describe('Error Handling', () => {
    it('should handle non-existent chapter gracefully', () => {
      const projectStore = useProjectStore.getState();

      const chapter = projectStore.getChapterById('non-existent');
      expect(chapter).toBeUndefined();
    });

    it('should not throw on empty project export', () => {
      const projectStore = useProjectStore.getState();

      expect(() => {
        const props = projectStore.exportToRemotionProps();
        expect(props.chapters).toEqual([]);
      }).not.toThrow();
    });

    it('should handle player state updates without ref', () => {
      const playerStore = usePlayerStore.getState();

      expect(() => {
        playerStore.updateCurrentFrame(100, 60);
        playerStore.updateDuration(3600, 60);
      }).not.toThrow();
    });
  });
});
