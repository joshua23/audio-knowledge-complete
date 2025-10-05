/**
 * Project Store - 项目数据状态管理
 * 管理视频项目的完整数据，包括章节、主题、配置等
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  RemotionCompositionProps,
  ChapterData,
  ThemeConfig,
  BackgroundMusicConfig,
} from '@/types/video.types';

/**
 * 项目状态接口
 */
export interface ProjectState {
  // 项目基本信息
  projectId: string | null;
  projectName: string;
  compositionId: string;

  // 视频配置
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;

  // 内容数据
  chapters: ChapterData[];
  theme: ThemeConfig;
  backgroundMusic?: BackgroundMusicConfig;
  logoUrl?: string;

  // 元数据
  createdAt: string;
  updatedAt: string;
}

/**
 * 项目操作接口
 */
export interface ProjectActions {
  // 项目管理
  createProject: (name: string) => void;
  loadProject: (projectId: string) => void;
  saveProject: () => void;
  resetProject: () => void;

  // 基本信息更新
  updateProjectName: (name: string) => void;
  updateCompositionId: (id: string) => void;

  // 视频配置更新
  updateVideoConfig: (config: Partial<Pick<ProjectState, 'fps' | 'width' | 'height' | 'durationInFrames'>>) => void;

  // 章节管理
  addChapter: (chapter: ChapterData) => void;
  updateChapter: (chapterId: string, updates: Partial<ChapterData>) => void;
  deleteChapter: (chapterId: string) => void;
  reorderChapters: (fromIndex: number, toIndex: number) => void;

  // 主题管理
  updateTheme: (theme: Partial<ThemeConfig>) => void;
  resetTheme: () => void;

  // 背景音乐管理
  setBackgroundMusic: (music: BackgroundMusicConfig) => void;
  removeBackgroundMusic: () => void;

  // Logo管理
  setLogo: (url: string) => void;
  removeLogo: () => void;

  // 数据导出
  exportToRemotionProps: () => RemotionCompositionProps;

  // 工具方法
  calculateTotalDuration: () => number;
  getChapterById: (chapterId: string) => ChapterData | undefined;
}

/**
 * 默认主题配置
 */
const defaultTheme: ThemeConfig = {
  name: 'dark',
  colors: {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    background: '#0f172a',
    text: '#f1f5f9',
    accent: '#06b6d4',
  },
  fonts: {
    primary: 'Inter, system-ui, sans-serif',
    heading: 'Poppins, sans-serif',
    mono: 'JetBrains Mono, monospace',
  },
  spacing: {
    base: 8,
    small: 4,
    medium: 16,
    large: 32,
  },
};

/**
 * 初始状态
 */
const initialState: ProjectState = {
  projectId: null,
  projectName: 'Untitled Project',
  compositionId: 'DynamicComposition',
  fps: 60,
  width: 1920,
  height: 1080,
  durationInFrames: 0,
  chapters: [],
  theme: defaultTheme,
  backgroundMusic: undefined,
  logoUrl: undefined,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

/**
 * Project Store
 */
export const useProjectStore = create<ProjectState & ProjectActions>()(
  persist(
    (set, get) => ({
      // 初始状态
      ...initialState,

      // 项目管理
      createProject: (name: string) => {
        const now = new Date().toISOString();
        const projectId = `project_${Date.now()}`;

        set({
          ...initialState,
          projectId,
          projectName: name,
          createdAt: now,
          updatedAt: now,
        });
      },

      loadProject: (projectId: string) => {
        // 从localStorage加载项目
        const stored = localStorage.getItem(`project_${projectId}`);
        if (stored) {
          const project = JSON.parse(stored);
          set(project);
        }
      },

      saveProject: () => {
        const state = get();
        const now = new Date().toISOString();

        set({ updatedAt: now });

        if (state.projectId) {
          localStorage.setItem(`project_${state.projectId}`, JSON.stringify({
            ...state,
            updatedAt: now,
          }));
        }
      },

      resetProject: () => {
        set({
          ...initialState,
          projectId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      },

      // 基本信息更新
      updateProjectName: (name: string) => {
        set({
          projectName: name,
          updatedAt: new Date().toISOString(),
        });
      },

      updateCompositionId: (id: string) => {
        set({
          compositionId: id,
          updatedAt: new Date().toISOString(),
        });
      },

      // 视频配置更新
      updateVideoConfig: (config) => {
        set({
          ...config,
          updatedAt: new Date().toISOString(),
        });
      },

      // 章节管理
      addChapter: (chapter: ChapterData) => {
        set((state) => ({
          chapters: [...state.chapters, chapter],
          updatedAt: new Date().toISOString(),
        }));
      },

      updateChapter: (chapterId: string, updates: Partial<ChapterData>) => {
        set((state) => ({
          chapters: state.chapters.map((ch) =>
            ch.id === chapterId ? { ...ch, ...updates } : ch
          ),
          updatedAt: new Date().toISOString(),
        }));
      },

      deleteChapter: (chapterId: string) => {
        set((state) => ({
          chapters: state.chapters.filter((ch) => ch.id !== chapterId),
          updatedAt: new Date().toISOString(),
        }));
      },

      reorderChapters: (fromIndex: number, toIndex: number) => {
        set((state) => {
          const chapters = [...state.chapters];
          const [moved] = chapters.splice(fromIndex, 1);
          chapters.splice(toIndex, 0, moved);

          return {
            chapters,
            updatedAt: new Date().toISOString(),
          };
        });
      },

      // 主题管理
      updateTheme: (theme: Partial<ThemeConfig>) => {
        set((state) => ({
          theme: {
            ...state.theme,
            ...theme,
            colors: { ...state.theme.colors, ...theme.colors },
            fonts: { ...state.theme.fonts, ...theme.fonts },
            spacing: { ...state.theme.spacing, ...theme.spacing },
          },
          updatedAt: new Date().toISOString(),
        }));
      },

      resetTheme: () => {
        set({
          theme: defaultTheme,
          updatedAt: new Date().toISOString(),
        });
      },

      // 背景音乐管理
      setBackgroundMusic: (music: BackgroundMusicConfig) => {
        set({
          backgroundMusic: music,
          updatedAt: new Date().toISOString(),
        });
      },

      removeBackgroundMusic: () => {
        set({
          backgroundMusic: undefined,
          updatedAt: new Date().toISOString(),
        });
      },

      // Logo管理
      setLogo: (url: string) => {
        set({
          logoUrl: url,
          updatedAt: new Date().toISOString(),
        });
      },

      removeLogo: () => {
        set({
          logoUrl: undefined,
          updatedAt: new Date().toISOString(),
        });
      },

      // 数据导出
      exportToRemotionProps: (): RemotionCompositionProps => {
        const state = get();

        return {
          chapters: state.chapters,
          theme: state.theme,
          backgroundMusic: state.backgroundMusic,
          logoUrl: state.logoUrl,
          fps: state.fps,
        };
      },

      // 工具方法
      calculateTotalDuration: (): number => {
        const state = get();
        return state.chapters.reduce((total, chapter) => total + chapter.durationInFrames, 0);
      },

      getChapterById: (chapterId: string): ChapterData | undefined => {
        const state = get();
        return state.chapters.find((ch) => ch.id === chapterId);
      },
    }),
    {
      name: 'project-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        projectId: state.projectId,
        projectName: state.projectName,
        compositionId: state.compositionId,
        fps: state.fps,
        width: state.width,
        height: state.height,
        durationInFrames: state.durationInFrames,
        chapters: state.chapters,
        theme: state.theme,
        backgroundMusic: state.backgroundMusic,
        logoUrl: state.logoUrl,
        createdAt: state.createdAt,
        updatedAt: state.updatedAt,
      }),
    }
  )
);

/**
 * Selectors - 优化的状态选择器
 */
export const projectSelectors = {
  // 基本选择器
  useProjectId: () => useProjectStore((state) => state.projectId),
  useProjectName: () => useProjectStore((state) => state.projectName),
  useChapters: () => useProjectStore((state) => state.chapters),
  useTheme: () => useProjectStore((state) => state.theme),

  // 派生选择器
  useChapterCount: () => useProjectStore((state) => state.chapters.length),
  useTotalDuration: () => useProjectStore((state) =>
    state.chapters.reduce((total, ch) => total + ch.durationInFrames, 0)
  ),
  useHasBackgroundMusic: () => useProjectStore((state) => !!state.backgroundMusic),
  useHasLogo: () => useProjectStore((state) => !!state.logoUrl),

  // 视频配置选择器
  useVideoConfig: () => useProjectStore((state) => ({
    fps: state.fps,
    width: state.width,
    height: state.height,
    durationInFrames: state.durationInFrames,
  })),

  // Remotion Props选择器
  useRemotionProps: () => useProjectStore((state) => state.exportToRemotionProps()),
};
