// Dynamic Video Composer for Remotion
import React from 'react';
import { Composition, Sequence, Audio, Video } from 'remotion';

/**
 * Dynamic Video Composer
 * Creates Remotion compositions based on project data
 */
export class DynamicVideoComposer {
  constructor(project) {
    this.project = project;
    this.fps = 60;
    this.width = 1920;
    this.height = 1080;
  }

  /**
   * Calculate timing for all chapters
   */
  calculateTiming() {
    let currentFrame = 0;
    const timing = {
      chapters: [],
      total: 0
    };

    // Add opening (10 seconds)
    timing.chapters.push({
      id: 'opening',
      start: currentFrame,
      duration: 10 * this.fps,
      type: 'opening'
    });
    currentFrame += 10 * this.fps;

    // Add main chapters
    this.project.chapters.forEach((chapter, index) => {
      const durationInFrames = chapter.duration * this.fps;
      timing.chapters.push({
        id: chapter.id,
        start: currentFrame,
        duration: durationInFrames,
        type: 'chapter',
        index: index,
        data: chapter
      });
      currentFrame += durationInFrames;
    });

    // Add ending (10 seconds)
    timing.chapters.push({
      id: 'ending',
      start: currentFrame,
      duration: 10 * this.fps,
      type: 'ending'
    });
    currentFrame += 10 * this.fps;

    timing.total = currentFrame;
    return timing;
  }

  /**
   * Create the main composition
   */
  createComposition() {
    const timing = this.calculateTiming();

    return {
      id: 'DynamicVideo',
      component: DynamicVideoComposition,
      durationInFrames: timing.total,
      fps: this.fps,
      width: this.width,
      height: this.height,
      defaultProps: {
        project: this.project,
        timing: timing
      }
    };
  }

  /**
   * Generate scene components dynamically
   */
  generateScenes() {
    const timing = this.calculateTiming();
    const scenes = [];

    timing.chapters.forEach((chapter) => {
      switch (chapter.type) {
        case 'opening':
          scenes.push({
            from: chapter.start,
            durationInFrames: chapter.duration,
            component: OpeningScene,
            props: {
              title: this.project.title
            }
          });
          break;

        case 'chapter':
          scenes.push({
            from: chapter.start,
            durationInFrames: chapter.duration,
            component: ChapterScene,
            props: {
              chapter: chapter.data,
              index: chapter.index
            }
          });
          break;

        case 'ending':
          scenes.push({
            from: chapter.start,
            durationInFrames: chapter.duration,
            component: EndingScene,
            props: {
              title: this.project.title
            }
          });
          break;
      }
    });

    return scenes;
  }

  /**
   * Export configuration for Remotion CLI
   */
  getExportConfig(settings) {
    const resolutionMap = {
      '720p': { width: 1280, height: 720 },
      '1080p': { width: 1920, height: 1080 },
      '4k': { width: 3840, height: 2160 }
    };

    const qualityMap = {
      'low': { crf: 28, videoBitrate: '2M' },
      'medium': { crf: 23, videoBitrate: '5M' },
      'high': { crf: 18, videoBitrate: '10M' }
    };

    const resolution = resolutionMap[settings.resolution] || resolutionMap['1080p'];
    const quality = qualityMap[settings.quality] || qualityMap['medium'];

    return {
      codec: settings.format === 'webm' ? 'vp8' : 'h264',
      crf: quality.crf,
      videoBitrate: quality.videoBitrate,
      width: resolution.width,
      height: resolution.height,
      fps: settings.fps || 60,
      outputLocation: `output/${this.project.id}.${settings.format}`
    };
  }
}

/**
 * Dynamic Video Composition Component
 */
function DynamicVideoComposition({ project, timing }) {
  return (
    <>
      {/* Background Music */}
      {project.backgroundMusic !== 'none' && (
        <Audio
          src={getBackgroundMusicUrl(project.backgroundMusic)}
          volume={0.3}
          startFrom={0}
        />
      )}

      {/* Opening Scene */}
      <Sequence from={0} durationInFrames={600}>
        <OpeningScene title={project.title} />
      </Sequence>

      {/* Chapter Scenes */}
      {timing.chapters
        .filter(ch => ch.type === 'chapter')
        .map((chapter) => (
          <Sequence
            key={chapter.id}
            from={chapter.start}
            durationInFrames={chapter.duration}
          >
            <ChapterScene
              chapter={chapter.data}
              index={chapter.index}
            />
          </Sequence>
        ))}

      {/* Ending Scene */}
      <Sequence from={timing.total - 600} durationInFrames={600}>
        <EndingScene title={project.title} />
      </Sequence>
    </>
  );
}

/**
 * Scene Components (Simplified versions)
 */
function OpeningScene({ title }) {
  // Simplified opening scene
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #0a0a0b 0%, #1a1a1b 100%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#ffffff'
    }}>
      <h1 style={{
        fontSize: '120px',
        fontWeight: 900,
        color: '#00ff88',
        marginBottom: '40px',
        textAlign: 'center'
      }}>
        {title}
      </h1>
      <p style={{
        fontSize: '40px',
        opacity: 0.8
      }}>
        AI Generated Video
      </p>
    </div>
  );
}

function ChapterScene({ chapter, index }) {
  // Simplified chapter scene
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #0a0a0b 0%, #1a1a1b 100%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '100px',
      color: '#ffffff'
    }}>
      <div style={{
        fontSize: '36px',
        color: '#00ff88',
        marginBottom: '20px',
        opacity: 0.8
      }}>
        第 {index + 1} 章
      </div>
      <h2 style={{
        fontSize: '80px',
        fontWeight: 800,
        marginBottom: '60px',
        textAlign: 'center',
        color: '#ffffff'
      }}>
        {chapter.title}
      </h2>
      <div style={{
        fontSize: '36px',
        lineHeight: 1.8,
        textAlign: 'center',
        maxWidth: '1200px',
        opacity: 0.9
      }}>
        {chapter.content.substring(0, 200)}...
      </div>
    </div>
  );
}

function EndingScene({ title }) {
  // Simplified ending scene
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #0a0a0b 0%, #1a1a1b 100%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#ffffff'
    }}>
      <h2 style={{
        fontSize: '60px',
        fontWeight: 800,
        marginBottom: '40px',
        color: '#00ff88'
      }}>
        感谢观看
      </h2>
      <p style={{
        fontSize: '36px',
        opacity: 0.8,
        marginBottom: '60px'
      }}>
        {title}
      </p>
      <p style={{
        fontSize: '24px',
        opacity: 0.6
      }}>
        Created with VideoGen AI
      </p>
    </div>
  );
}

/**
 * Helper functions
 */
function getBackgroundMusicUrl(musicType) {
  const musicMap = {
    'corporate': '/audio/music/corporate.mp3',
    'inspiring': '/audio/music/inspiring.mp3',
    'calm': '/audio/music/calm.mp3',
    'tech': '/audio/music/tech.mp3'
  };

  return musicMap[musicType] || null;
}

/**
 * Export utilities for non-React usage
 */
export const VideoComposer = {
  /**
   * Create a composition from project data
   */
  createFromProject: (project) => {
    const composer = new DynamicVideoComposer(project);
    return composer.createComposition();
  },

  /**
   * Generate export command for CLI
   */
  generateExportCommand: (project, settings) => {
    const composer = new DynamicVideoComposer(project);
    const config = composer.getExportConfig(settings);

    return `npx remotion render src/remotion/DynamicVideo.tsx DynamicVideo ${config.outputLocation} ` +
           `--codec=${config.codec} --crf=${config.crf} --video-bitrate=${config.videoBitrate} ` +
           `--width=${config.width} --height=${config.height} --fps=${config.fps}`;
  },

  /**
   * Calculate video duration
   */
  calculateDuration: (chapters) => {
    const chapterDuration = chapters.reduce((sum, ch) => sum + ch.duration, 0);
    return chapterDuration + 20; // Add 10s opening + 10s ending
  },

  /**
   * Validate project structure
   */
  validateProject: (project) => {
    const errors = [];

    if (!project.title) {
      errors.push('项目标题不能为空');
    }

    if (!project.chapters || project.chapters.length === 0) {
      errors.push('至少需要一个章节');
    }

    project.chapters?.forEach((chapter, index) => {
      if (!chapter.title) {
        errors.push(`第 ${index + 1} 章标题不能为空`);
      }
      if (!chapter.content) {
        errors.push(`第 ${index + 1} 章内容不能为空`);
      }
      if (!chapter.duration || chapter.duration <= 0) {
        errors.push(`第 ${index + 1} 章时长无效`);
      }
    });

    return {
      valid: errors.length === 0,
      errors: errors
    };
  }
};

export default DynamicVideoComposer;