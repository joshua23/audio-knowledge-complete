// Type definitions for the video generation platform

export interface Chapter {
  id: string;
  title: string;
  content: string;
  duration: number; // in seconds
  narration: string;
  audioUrl?: string;
  startFrame?: number;
  endFrame?: number;
}

export interface VideoProject {
  id: string;
  title: string;
  description?: string;
  chapters: Chapter[];
  totalDuration: number;
  backgroundMusic?: string;
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'draft' | 'processing' | 'ready' | 'error';
}

export interface ParsedText {
  title: string;
  chapters: Array<{
    title: string;
    content: string;
    duration: number;
    narration: string;
  }>;
  totalDuration: number;
}

export interface VideoSettings {
  resolution: '720p' | '1080p' | '4k';
  fps: 30 | 60;
  quality: 'low' | 'medium' | 'high';
  format: 'mp4' | 'webm';
  includeSubtitles: boolean;
  includeBackgroundMusic: boolean;
}

export interface TTSConfig {
  voice: string;
  language: string;
  speed: number;
  pitch: number;
}

export interface AssetItem {
  id: string;
  type: 'image' | 'audio' | 'video';
  name: string;
  url: string;
  thumbnail?: string;
  duration?: number; // for audio/video
  dimensions?: {
    width: number;
    height: number;
  }; // for images/video
}

export interface ExportProgress {
  status: 'idle' | 'processing' | 'complete' | 'error';
  progress: number; // 0-100
  message?: string;
  outputUrl?: string;
  error?: string;
}

export interface AIParseRequest {
  text: string;
  options?: {
    maxChapters?: number;
    targetDuration?: number; // in seconds
    style?: 'educational' | 'storytelling' | 'presentation';
  };
}

export interface AIParseResponse {
  success: boolean;
  data?: ParsedText;
  error?: string;
}

// Remotion-specific types
export interface SceneData {
  id: string;
  type: string;
  durationInFrames: number;
  content: Record<string, any>;
}

export interface ChapterData {
  id: string;
  title: string;
  durationInFrames: number;
  scenes: SceneData[];
}

export interface ThemeConfig {
  name?: string;
  colors: {
    primary: string;
    secondary?: string;
    background: string;
    text: string;
    accent?: string;
  };
  fonts?: {
    primary?: string;
    heading?: string;
    mono?: string;
  };
  spacing?: {
    base?: number;
    small?: number;
    medium?: number;
    large?: number;
  };
}

export interface BackgroundMusicConfig {
  src: string;
  startFrom?: number;
  volume?: number;
}

export interface RemotionCompositionProps {
  chapters: ChapterData[];
  theme?: ThemeConfig;
  backgroundMusic?: BackgroundMusicConfig;
  logoUrl?: string;
  fps?: number;
}