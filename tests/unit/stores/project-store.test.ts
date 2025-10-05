/**
 * project-store.ts 单元测试
 * 测试项目状态管理功能
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useProjectStore, projectSelectors } from '@/stores/project-store';
import type { ChapterData, ThemeConfig } from '@/types/video.types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('project-store', () => {
  beforeEach(() => {
    useProjectStore.getState().resetProject();
    localStorageMock.clear();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = useProjectStore.getState();

      expect(state.projectId).toBeNull();
      expect(state.projectName).toBe('Untitled Project');
      expect(state.compositionId).toBe('DynamicComposition');
      expect(state.fps).toBe(60);
      expect(state.width).toBe(1920);
      expect(state.height).toBe(1080);
      expect(state.durationInFrames).toBe(0);
      expect(state.chapters).toEqual([]);
      expect(state.theme).toBeDefined();
      expect(state.theme.name).toBe('dark');
      expect(state.backgroundMusic).toBeUndefined();
      expect(state.logoUrl).toBeUndefined();
    });

    it('should have valid timestamps', () => {
      const state = useProjectStore.getState();

      expect(state.createdAt).toBeTruthy();
      expect(state.updatedAt).toBeTruthy();
      expect(new Date(state.createdAt).getTime()).toBeLessThanOrEqual(new Date().getTime());
    });
  });

  describe('Project Management', () => {
    it('should create new project', () => {
      const store = useProjectStore.getState();
      store.createProject('My Video Project');

      const state = useProjectStore.getState();

      expect(state.projectId).toBeTruthy();
      expect(state.projectId).toMatch(/^project_\d+$/);
      expect(state.projectName).toBe('My Video Project');
      expect(state.chapters).toEqual([]);
    });

    it('should reset project', () => {
      const store = useProjectStore.getState();

      // Create project and add data
      store.createProject('Test Project');
      store.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });

      // Reset
      store.resetProject();

      const state = useProjectStore.getState();
      expect(state.projectId).toBeNull();
      expect(state.projectName).toBe('Untitled Project');
      expect(state.chapters).toEqual([]);
    });

    it('should update project name', () => {
      const store = useProjectStore.getState();
      const oldUpdatedAt = useProjectStore.getState().updatedAt;

      // Wait a bit to ensure timestamp difference
      vi.useFakeTimers();
      vi.advanceTimersByTime(100);

      store.updateProjectName('New Project Name');

      const state = useProjectStore.getState();
      expect(state.projectName).toBe('New Project Name');
      expect(state.updatedAt).not.toBe(oldUpdatedAt);

      vi.useRealTimers();
    });

    it('should update composition ID', () => {
      const store = useProjectStore.getState();
      store.updateCompositionId('CustomComposition');

      const state = useProjectStore.getState();
      expect(state.compositionId).toBe('CustomComposition');
    });
  });

  describe('Video Configuration', () => {
    it('should update video config', () => {
      const store = useProjectStore.getState();

      store.updateVideoConfig({
        fps: 30,
        width: 1280,
        height: 720,
      });

      const state = useProjectStore.getState();
      expect(state.fps).toBe(30);
      expect(state.width).toBe(1280);
      expect(state.height).toBe(720);
    });

    it('should update partial video config', () => {
      const store = useProjectStore.getState();

      store.updateVideoConfig({ fps: 24 });

      const state = useProjectStore.getState();
      expect(state.fps).toBe(24);
      expect(state.width).toBe(1920); // unchanged
      expect(state.height).toBe(1080); // unchanged
    });
  });

  describe('Chapter Management', () => {
    const mockChapter: ChapterData = {
      id: 'ch1',
      title: 'Introduction',
      durationInFrames: 600,
      scenes: [
        {
          id: 'scene1',
          type: 'simple-text',
          durationInFrames: 300,
          content: { text: 'Hello World' },
        },
      ],
    };

    it('should add chapter', () => {
      const store = useProjectStore.getState();
      store.addChapter(mockChapter);

      const state = useProjectStore.getState();
      expect(state.chapters).toHaveLength(1);
      expect(state.chapters[0]).toEqual(mockChapter);
    });

    it('should add multiple chapters', () => {
      const store = useProjectStore.getState();

      store.addChapter(mockChapter);
      store.addChapter({ ...mockChapter, id: 'ch2', title: 'Chapter 2' });
      store.addChapter({ ...mockChapter, id: 'ch3', title: 'Chapter 3' });

      const state = useProjectStore.getState();
      expect(state.chapters).toHaveLength(3);
    });

    it('should update chapter', () => {
      const store = useProjectStore.getState();
      store.addChapter(mockChapter);

      store.updateChapter('ch1', { title: 'Updated Title', durationInFrames: 900 });

      const state = useProjectStore.getState();
      expect(state.chapters[0].title).toBe('Updated Title');
      expect(state.chapters[0].durationInFrames).toBe(900);
    });

    it('should not update non-existent chapter', () => {
      const store = useProjectStore.getState();
      store.addChapter(mockChapter);

      store.updateChapter('non-existent', { title: 'Should not update' });

      const state = useProjectStore.getState();
      expect(state.chapters[0].title).toBe('Introduction');
    });

    it('should delete chapter', () => {
      const store = useProjectStore.getState();
      store.addChapter(mockChapter);
      store.addChapter({ ...mockChapter, id: 'ch2', title: 'Chapter 2' });

      store.deleteChapter('ch1');

      const state = useProjectStore.getState();
      expect(state.chapters).toHaveLength(1);
      expect(state.chapters[0].id).toBe('ch2');
    });

    it('should reorder chapters', () => {
      const store = useProjectStore.getState();
      store.addChapter({ ...mockChapter, id: 'ch1', title: 'Chapter 1' });
      store.addChapter({ ...mockChapter, id: 'ch2', title: 'Chapter 2' });
      store.addChapter({ ...mockChapter, id: 'ch3', title: 'Chapter 3' });

      // Move chapter from index 0 to index 2
      store.reorderChapters(0, 2);

      const state = useProjectStore.getState();
      expect(state.chapters[0].id).toBe('ch2');
      expect(state.chapters[1].id).toBe('ch3');
      expect(state.chapters[2].id).toBe('ch1');
    });

    it('should get chapter by ID', () => {
      const store = useProjectStore.getState();
      store.addChapter(mockChapter);
      store.addChapter({ ...mockChapter, id: 'ch2', title: 'Chapter 2' });

      const chapter = store.getChapterById('ch2');

      expect(chapter).toBeDefined();
      expect(chapter?.id).toBe('ch2');
      expect(chapter?.title).toBe('Chapter 2');
    });

    it('should return undefined for non-existent chapter ID', () => {
      const store = useProjectStore.getState();
      const chapter = store.getChapterById('non-existent');

      expect(chapter).toBeUndefined();
    });
  });

  describe('Theme Management', () => {
    it('should update theme', () => {
      const store = useProjectStore.getState();

      store.updateTheme({
        colors: {
          primary: '#ff0000',
          secondary: '#00ff00',
        },
      });

      const state = useProjectStore.getState();
      expect(state.theme.colors.primary).toBe('#ff0000');
      expect(state.theme.colors.secondary).toBe('#00ff00');
      expect(state.theme.colors.background).toBe('#0f172a'); // unchanged
    });

    it('should reset theme', () => {
      const store = useProjectStore.getState();

      // Modify theme
      store.updateTheme({
        colors: { primary: '#ff0000' },
      });

      // Reset
      store.resetTheme();

      const state = useProjectStore.getState();
      expect(state.theme.name).toBe('dark');
      expect(state.theme.colors.primary).toBe('#3b82f6');
    });
  });

  describe('Background Music Management', () => {
    const mockMusic = {
      src: '/audio/music.mp3',
      startFrom: 0,
      volume: 0.5,
    };

    it('should set background music', () => {
      const store = useProjectStore.getState();
      store.setBackgroundMusic(mockMusic);

      const state = useProjectStore.getState();
      expect(state.backgroundMusic).toEqual(mockMusic);
    });

    it('should remove background music', () => {
      const store = useProjectStore.getState();
      store.setBackgroundMusic(mockMusic);
      store.removeBackgroundMusic();

      const state = useProjectStore.getState();
      expect(state.backgroundMusic).toBeUndefined();
    });
  });

  describe('Logo Management', () => {
    it('should set logo', () => {
      const store = useProjectStore.getState();
      store.setLogo('/images/logo.png');

      const state = useProjectStore.getState();
      expect(state.logoUrl).toBe('/images/logo.png');
    });

    it('should remove logo', () => {
      const store = useProjectStore.getState();
      store.setLogo('/images/logo.png');
      store.removeLogo();

      const state = useProjectStore.getState();
      expect(state.logoUrl).toBeUndefined();
    });
  });

  describe('Data Export', () => {
    it('should export to Remotion props', () => {
      const store = useProjectStore.getState();

      store.createProject('Test Project');
      store.updateVideoConfig({ fps: 30 });
      store.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });
      store.setBackgroundMusic({
        src: '/audio/music.mp3',
        startFrom: 0,
        volume: 0.5,
      });
      store.setLogo('/images/logo.png');

      const props = store.exportToRemotionProps();

      expect(props.chapters).toHaveLength(1);
      expect(props.theme).toBeDefined();
      expect(props.backgroundMusic).toBeDefined();
      expect(props.logoUrl).toBe('/images/logo.png');
      expect(props.fps).toBe(30);
    });
  });

  describe('Utility Methods', () => {
    it('should calculate total duration', () => {
      const store = useProjectStore.getState();

      store.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });
      store.addChapter({
        id: 'ch2',
        title: 'Chapter 2',
        durationInFrames: 900,
        scenes: [],
      });

      const totalDuration = store.calculateTotalDuration();

      expect(totalDuration).toBe(1500); // 600 + 900
    });

    it('should return 0 for empty chapters', () => {
      const store = useProjectStore.getState();
      const totalDuration = store.calculateTotalDuration();

      expect(totalDuration).toBe(0);
    });
  });

  describe('Persistence', () => {
    it('should save project to localStorage', () => {
      const store = useProjectStore.getState();

      store.createProject('Persistent Project');
      store.saveProject();

      const projectId = useProjectStore.getState().projectId;
      const saved = localStorageMock.getItem(`project_${projectId}`);

      expect(saved).toBeTruthy();

      const parsed = JSON.parse(saved!);
      expect(parsed.projectName).toBe('Persistent Project');
    });

    it('should load project from localStorage', () => {
      const store = useProjectStore.getState();

      // Create and save project
      store.createProject('Loadable Project');
      const projectId = useProjectStore.getState().projectId!;
      store.addChapter({
        id: 'ch1',
        title: 'Chapter 1',
        durationInFrames: 600,
        scenes: [],
      });
      store.saveProject();

      // Reset and load
      store.resetProject();
      store.loadProject(projectId);

      const state = useProjectStore.getState();
      expect(state.projectName).toBe('Loadable Project');
      expect(state.chapters).toHaveLength(1);
    });
  });
});
