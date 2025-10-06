/**
 * 预览页面主入口
 * 组装各个模块，协调预览功能
 */

import { PreviewUI } from './preview-ui.js';
import { VideoPlayer } from './video-player.js';
import { SubtitleRenderer } from './subtitle-renderer.js';
import {
  loadProjectForPreview,
  getExportSettings,
  saveExportSettings,
  addRenderRecord,
  getPreviewMode,
  estimateFileSize,
  estimateRenderTime,
  restorePreviewState,
  clearPreviewState
} from './preview-storage.js';
import { showNotification, showLoading, hideLoading } from '../shared/notification.js';
import { getConfigValue } from '../../config/app-config.js';

/**
 * 预览应用主类
 */
class PreviewApp {
  constructor() {
    this.ui = new PreviewUI();
    this.player = new VideoPlayer('#remotionPlayer');

    // 初始化字幕渲染器，使用配置的延迟值
    const subtitleDelay = getConfigValue('subtitle.timing.delay', 0);
    this.subtitleRenderer = new SubtitleRenderer('#remotionPlayer', {
      subtitleDelay: subtitleDelay
    });

    this.project = null;
    this.previewMode = 'preview';
    this.exportInProgress = false;
  }

  /**
   * 初始化应用
   */
  async initialize() {
    console.log('Initializing Preview App...');

    // 获取URL参数
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('project');
    this.previewMode = getPreviewMode(urlParams);

    // 加载项目数据
    this.project = loadProjectForPreview(projectId);

    if (!this.project) {
      showNotification('项目数据未找到，请返回编辑器', 'error');
      setTimeout(() => {
        window.location.href = 'editor.html';
      }, 2000);
      return;
    }


    // 显示加载状态
    const loading = showLoading('正在加载视频预览...');

    try {
      // 模拟加载延迟
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 初始化UI
      this.initializeUI();

      // 初始化播放器（异步）
      await this.initializePlayer();

      // 初始化字幕（异步）
      await this.initializeSubtitles();

      // 更新UI显示
      this.updateUI();

      // 恢复播放状态
      const savedState = restorePreviewState();
      if (savedState) {
        this.player.restoreState(savedState);
      }

      loading.hide();
      console.log('Preview App initialized successfully');

    } catch (error) {
      loading.hide();
      console.error('Initialization error:', error);
      showNotification('初始化失败：' + error.message, 'error');
    }
  }

  /**
   * 初始化UI
   */
  initializeUI() {
    this.ui.initialize({
      onPlayPause: () => this.handlePlayPause(),
      onSeek: (progress) => this.handleSeek(progress),
      onSeekEnd: (progress) => this.handleSeekEnd(progress),
      onRewind: (seconds) => this.handleRewind(seconds),
      onForward: (seconds) => this.handleForward(seconds),
      onMuteToggle: () => this.handleMuteToggle(),
      onFullscreen: () => this.handleFullscreen(),
      onBackToEditor: () => this.handleBackToEditor(),
      onExport: () => this.handleExport(),
      onStartExport: () => this.handleStartExport(),
      onCancelExport: () => this.handleCancelExport(),
      onDownload: () => this.handleDownload(),
      onExportSettingChange: (settings) => this.handleExportSettingChange(settings),
      onSubtitleToggle: (enabled) => this.handleSubtitleToggle(enabled)
    });

    // 渲染章节时间轴
    this.ui.renderChapterTimeline(
      this.project.chapters,
      (chapterId, startTime) => this.handleChapterClick(chapterId, startTime)
    );
  }

  /**
   * 初始化播放器
   */
  async initializePlayer() {
    await this.player.initialize({
      duration: this.project.totalDuration || 0,
      chapters: this.project.chapters || [],
      onTimeUpdate: (time) => this.handleTimeUpdate(time),
      onChapterChange: (chapter) => this.handleChapterChange(chapter),
      onPlayStateChange: (isPlaying) => this.handlePlayStateChange(isPlaying)
    });
  }

  /**
   * 初始化字幕
   */
  async initializeSubtitles() {
    await this.subtitleRenderer.initialize(this.project.chapters || []);
  }

  /**
   * 更新UI显示
   */
  updateUI() {
    // 更新项目信息
    this.ui.updateProjectInfo(this.project);

    // 更新视频信息
    const settings = getExportSettings();
    const fileSize = estimateFileSize(
      this.project.totalDuration,
      settings.resolution,
      settings.quality
    );
    const renderTime = estimateRenderTime(
      this.project.totalDuration,
      settings.quality
    );

    this.ui.updateVideoInfo({ fileSize, renderTime });
  }

  /**
   * 处理播放/暂停
   */
  handlePlayPause() {
    this.player.togglePlayPause();
  }

  /**
   * 处理进度拖动
   * @param {number} progress
   */
  handleSeek(progress) {
    this.player.seekToProgress(progress);
  }

  /**
   * 处理进度拖动结束
   * @param {number} progress
   */
  handleSeekEnd(progress) {
    // 可以在这里添加额外的逻辑
    console.log('Seek ended at:', progress);
  }

  /**
   * 处理快退
   * @param {number} seconds
   */
  handleRewind(seconds) {
    this.player.rewind(seconds);
  }

  /**
   * 处理快进
   * @param {number} seconds
   */
  handleForward(seconds) {
    this.player.forward(seconds);
  }

  /**
   * 处理静音切换
   */
  handleMuteToggle() {
    this.player.toggleMute();
    showNotification('音频控制功能开发中', 'info');
  }

  /**
   * 处理全屏切换
   */
  handleFullscreen() {
    this.player.toggleFullscreen();
  }

  /**
   * 处理时间更新
   * @param {number} time
   */
  handleTimeUpdate(time) {
    // 更新UI时间显示
    this.ui.updateTimeDisplay(time, this.player.getDuration());

    // 更新字幕
    this.subtitleRenderer.update(time);
  }

  /**
   * 处理章节变更
   * @param {Object} chapter
   */
  handleChapterChange(chapter) {
    if (chapter) {
      this.ui.updateActiveChapter(chapter.id);
      console.log('Chapter changed:', chapter.title);
    }
  }

  /**
   * 处理播放状态变更
   * @param {boolean} isPlaying
   */
  handlePlayStateChange(isPlaying) {
    this.ui.updatePlayState(isPlaying);
  }

  /**
   * 处理章节点击
   * @param {string} chapterId
   * @param {number} startTime
   */
  handleChapterClick(chapterId, startTime) {
    this.player.seek(startTime);
  }

  /**
   * 处理返回编辑器
   */
  handleBackToEditor() {
    // 清除预览状态
    clearPreviewState();
    window.location.href = 'editor.html';
  }

  /**
   * 处理导出
   */
  handleExport() {
    this.ui.showExportModal();
  }

  /**
   * 处理开始导出
   */
  async handleStartExport() {
    if (this.exportInProgress) return;

    this.exportInProgress = true;
    const settings = this.ui.getExportSettings();

    // 保存导出设置
    saveExportSettings(settings);

    // 暂停播放
    this.player.pause();

    // 显示导出进度
    this.ui.updateExportProgress(0, '正在准备导出...', '正在初始化渲染引擎...');

    // 模拟导出过程
    await this.simulateExport(settings);
  }

  /**
   * 模拟导出过程
   * @param {Object} settings
   */
  async simulateExport(settings) {
    let progress = 0;
    const totalFrames = this.project.totalDuration * 60; // 60fps
    const framesPerUpdate = Math.ceil(totalFrames / 100);

    const exportInterval = setInterval(() => {
      progress += Math.random() * 5;

      if (progress >= 100) {
        progress = 100;
        clearInterval(exportInterval);
        this.onExportComplete(settings);
      }

      // 更新进度显示
      this.updateExportProgress(progress);
    }, 1000);
  }

  /**
   * 更新导出进度
   * @param {number} progress
   */
  updateExportProgress(progress) {
    let message = '';

    if (progress < 20) {
      message = '正在准备视频资源...';
    } else if (progress < 40) {
      message = '正在渲染视频帧...';
    } else if (progress < 60) {
      message = '正在处理音频轨道...';
    } else if (progress < 80) {
      message = '正在合成视频...';
    } else {
      message = '正在完成导出...';
    }

    this.ui.updateExportProgress(
      progress,
      `正在导出... ${Math.round(progress)}%`,
      message
    );

    // 更新剩余时间估算
    const remaining = Math.ceil((100 - progress) / 10);
    this.ui.updateExportTime(remaining);
  }

  /**
   * 导出完成处理
   * @param {Object} settings
   */
  onExportComplete(settings) {
    this.exportInProgress = false;

    // 记录渲染历史
    addRenderRecord({
      projectId: this.project.id,
      projectTitle: this.project.title,
      duration: this.project.totalDuration,
      settings: settings,
      status: 'completed'
    });

    // 显示完成状态
    this.ui.showExportComplete();
    showNotification('视频导出成功！', 'success');
  }

  /**
   * 处理取消导出
   */
  handleCancelExport() {
    if (!this.exportInProgress) {
      this.ui.hideExportModal();
      return;
    }

    // TODO: 实际取消导出逻辑
    this.exportInProgress = false;
    this.ui.hideExportModal();
    showNotification('导出已取消', 'info');
  }

  /**
   * 处理下载视频
   */
  handleDownload() {
    // 模拟下载
    showNotification('视频下载已开始', 'success');

    // 创建虚拟下载链接
    const link = document.createElement('a');
    link.href = '#'; // 实际应该是视频文件URL
    link.download = `${this.project.title || 'video'}.mp4`;
    link.click();

    this.ui.hideExportModal();
  }

  /**
   * 处理导出设置变更
   * @param {Object} settings
   */
  handleExportSettingChange(settings) {
    // 更新文件大小和渲染时间估算
    const fileSize = estimateFileSize(
      this.project.totalDuration,
      settings.resolution,
      settings.quality
    );
    const renderTime = estimateRenderTime(
      this.project.totalDuration,
      settings.quality
    );

    this.ui.updateVideoInfo({ fileSize, renderTime });

    // 保存设置
    saveExportSettings(settings);
  }

  /**
   * 处理字幕切换
   * @param {boolean} enabled
   */
  handleSubtitleToggle(enabled) {
    this.subtitleRenderer.setEnabled(enabled);
    showNotification(enabled ? '字幕已开启' : '字幕已关闭', 'info');
  }

  /**
   * 销毁应用
   */
  destroy() {
    this.player.destroy();
    this.subtitleRenderer.destroy();
    this.ui.destroy();
    console.log('Preview App destroyed');
  }
}

// 创建并初始化应用实例
const previewApp = new PreviewApp();

// DOM加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    previewApp.initialize();
  });
} else {
  previewApp.initialize();
}

// 导出应用实例（用于调试）
window.previewApp = previewApp;

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
  previewApp.destroy();
});

export default previewApp;