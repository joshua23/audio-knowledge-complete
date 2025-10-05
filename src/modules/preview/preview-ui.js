/**
 * 预览界面UI模块
 * 管理预览页面的用户界面交互
 */

import {
  getElement,
  getElements,
  setContent,
  showElement,
  hideElement,
  addEventListeners,
  setStyles
} from '../shared/dom-utils.js';
import { formatDuration } from '../shared/validation.js';

/**
 * 预览UI管理器
 */
export class PreviewUI {
  constructor() {
    this.elements = {};
    this.callbacks = {};
    this.initialized = false;
  }

  /**
   * 初始化UI
   * @param {Object} callbacks - 回调函数集合
   */
  initialize(callbacks = {}) {
    this.callbacks = callbacks;
    this.cacheElements();
    this.setupEventListeners();
    this.initialized = true;
  }

  /**
   * 缓存DOM元素
   */
  cacheElements() {
    this.elements = {
      // 项目信息
      projectName: getElement('#projectName'),
      videoDuration: getElement('#videoDuration'),
      chapterCount: getElement('#chapterCount'),
      estimatedSize: getElement('#estimatedSize'),
      estimatedTime: getElement('#estimatedTime'),

      // 播放器容器
      playerContainer: getElement('#remotionPlayer'),
      chapterTimeline: getElement('#chapterTimeline'),

      // 播放控制
      playPauseBtn: getElement('#playPause'),
      playIcon: getElement('#playIcon'),
      pauseIcon: getElement('#pauseIcon'),
      timelineSeek: getElement('#timelineSeek'),
      timelineProgress: getElement('#timelineProgress'),
      currentTimeDisplay: getElement('#currentTime'),
      totalTimeDisplay: getElement('#totalTime'),
      muteToggle: getElement('#muteToggle'),
      fullscreenBtn: getElement('#fullscreen'),

      // 导出设置
      exportResolution: getElement('#exportResolution'),
      exportFormat: getElement('#exportFormat'),
      exportQuality: getElement('#exportQuality'),
      includeSubtitles: getElement('#includeSubtitles'),

      // 操作按钮
      backToEditorBtn: getElement('#backToEditor'),
      exportVideoBtn: getElement('#exportVideo'),
      startExportBtn: getElement('#startExport'),

      // 模态框和覆盖层
      exportModal: getElement('#exportModal'),
      loadingOverlay: getElement('#loadingOverlay'),
      exportProgressBar: getElement('#exportProgressBar'),
      exportStatus: getElement('#exportStatus'),
      exportPercent: getElement('#exportPercent'),
      exportMessage: getElement('#exportMessage'),
      exportTime: getElement('#exportTime'),
      cancelExportBtn: getElement('#cancelExport'),
      downloadVideoBtn: getElement('#downloadVideo')
    };
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    const { elements, callbacks } = this;

    // 播放控制
    if (elements.playPauseBtn) {
      addEventListeners(elements.playPauseBtn, {
        click: () => callbacks.onPlayPause && callbacks.onPlayPause()
      });
    }

    // 时间轴拖动
    if (elements.timelineSeek) {
      addEventListeners(elements.timelineSeek, {
        input: (e) => {
          const progress = parseFloat(e.target.value);
          if (callbacks.onSeek) {
            callbacks.onSeek(progress);
          }
        },
        change: (e) => {
          const progress = parseFloat(e.target.value);
          if (callbacks.onSeekEnd) {
            callbacks.onSeekEnd(progress);
          }
        }
      });
    }

    // 返回编辑器
    if (elements.backToEditorBtn) {
      addEventListeners(elements.backToEditorBtn, {
        click: () => {
          console.log('Back to editor clicked');
          if (callbacks.onBackToEditor) {
            callbacks.onBackToEditor();
          } else {
            window.location.href = 'editor.html';
          }
        }
      });
    }

    // 导出按钮
    if (elements.exportVideoBtn) {
      addEventListeners(elements.exportVideoBtn, {
        click: () => callbacks.onExport && callbacks.onExport()
      });
    }

    if (elements.startExportBtn) {
      addEventListeners(elements.startExportBtn, {
        click: () => callbacks.onStartExport && callbacks.onStartExport()
      });
    }

    // 取消导出
    if (elements.cancelExportBtn) {
      addEventListeners(elements.cancelExportBtn, {
        click: () => callbacks.onCancelExport && callbacks.onCancelExport()
      });
    }

    // 下载视频
    if (elements.downloadVideoBtn) {
      addEventListeners(elements.downloadVideoBtn, {
        click: () => callbacks.onDownload && callbacks.onDownload()
      });
    }

    // 全屏按钮
    if (elements.fullscreenBtn) {
      addEventListeners(elements.fullscreenBtn, {
        click: () => callbacks.onFullscreen && callbacks.onFullscreen()
      });
    }

    // 静音切换
    if (elements.muteToggle) {
      addEventListeners(elements.muteToggle, {
        click: () => callbacks.onMuteToggle && callbacks.onMuteToggle()
      });
    }

    // 导出设置变更
    ['exportResolution', 'exportFormat', 'exportQuality'].forEach(setting => {
      if (elements[setting]) {
        addEventListeners(elements[setting], {
          change: () => {
            if (callbacks.onExportSettingChange) {
              callbacks.onExportSettingChange(this.getExportSettings());
            }
          }
        });
      }
    });

    if (elements.includeSubtitles) {
      addEventListeners(elements.includeSubtitles, {
        change: (e) => {
          if (callbacks.onSubtitleToggle) {
            callbacks.onSubtitleToggle(e.target.checked);
          }
        }
      });
    }

    // 键盘快捷键
    this.setupKeyboardShortcuts();
  }

  /**
   * 设置键盘快捷键
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // 空格键 播放/暂停
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        if (this.callbacks.onPlayPause) {
          this.callbacks.onPlayPause();
        }
      }

      // 左箭头 后退5秒
      if (e.code === 'ArrowLeft') {
        if (this.callbacks.onRewind) {
          this.callbacks.onRewind(5);
        }
      }

      // 右箭头 前进5秒
      if (e.code === 'ArrowRight') {
        if (this.callbacks.onForward) {
          this.callbacks.onForward(5);
        }
      }

      // M 静音切换
      if (e.code === 'KeyM') {
        if (this.callbacks.onMuteToggle) {
          this.callbacks.onMuteToggle();
        }
      }

      // F 全屏切换
      if (e.code === 'KeyF') {
        if (this.callbacks.onFullscreen) {
          this.callbacks.onFullscreen();
        }
      }

      // ESC 退出全屏
      if (e.code === 'Escape') {
        if (document.fullscreenElement && this.callbacks.onFullscreen) {
          this.callbacks.onFullscreen();
        }
      }
    });
  }

  /**
   * 更新项目信息
   * @param {Object} project
   */
  updateProjectInfo(project) {
    if (!project) return;

    const { elements } = this;

    if (elements.projectName) {
      setContent(elements.projectName, project.title || '未命名项目');
    }

    if (elements.videoDuration) {
      setContent(elements.videoDuration, formatDuration(project.totalDuration || 0));
    }

    if (elements.chapterCount) {
      setContent(elements.chapterCount, project.chapters ? project.chapters.length : 0);
    }
  }

  /**
   * 更新视频信息
   * @param {Object} info
   */
  updateVideoInfo(info) {
    const { elements } = this;

    if (elements.estimatedSize) {
      setContent(elements.estimatedSize, `${info.fileSize || 0} MB`);
    }

    if (elements.estimatedTime) {
      setContent(elements.estimatedTime, `${info.renderTime || 0} 分钟`);
    }
  }

  /**
   * 渲染章节时间轴
   * @param {Array} chapters
   * @param {Function} onChapterClick
   */
  renderChapterTimeline(chapters, onChapterClick) {
    const { chapterTimeline } = this.elements;
    if (!chapterTimeline) return;

    let currentStartTime = 0;
    const chapterElements = chapters.map((chapter, index) => {
      const startTime = currentStartTime;
      currentStartTime += chapter.duration;

      const marker = document.createElement('div');
      marker.className = 'chapter-marker';
      marker.dataset.chapterId = chapter.id;
      marker.dataset.startTime = startTime;

      marker.innerHTML = `
        <span class="chapter-marker-number">第${index + 1}章</span>
        <span class="chapter-marker-title">${chapter.title}</span>
        <span class="chapter-marker-time">${formatDuration(startTime)}</span>
      `;

      if (onChapterClick) {
        marker.addEventListener('click', () => onChapterClick(chapter.id, startTime));
      }

      return marker;
    });

    chapterTimeline.innerHTML = '';
    chapterElements.forEach(el => chapterTimeline.appendChild(el));
  }

  /**
   * 更新播放状态
   * @param {boolean} isPlaying
   */
  updatePlayState(isPlaying) {
    const { playIcon, pauseIcon } = this.elements;

    if (playIcon && pauseIcon) {
      if (isPlaying) {
        hideElement(playIcon);
        showElement(pauseIcon);
      } else {
        showElement(playIcon);
        hideElement(pauseIcon);
      }
    }
  }

  /**
   * 更新时间显示
   * @param {number} currentTime
   * @param {number} duration
   */
  updateTimeDisplay(currentTime, duration) {
    const { currentTimeDisplay, totalTimeDisplay, timelineSeek, timelineProgress } = this.elements;

    if (currentTimeDisplay) {
      setContent(currentTimeDisplay, formatDuration(currentTime));
    }

    if (totalTimeDisplay) {
      setContent(totalTimeDisplay, formatDuration(duration));
    }

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    if (timelineSeek) {
      timelineSeek.value = progress;
    }

    if (timelineProgress) {
      setStyles(timelineProgress, { width: `${progress}%` });
    }
  }

  /**
   * 更新活动章节
   * @param {string} chapterId
   */
  updateActiveChapter(chapterId) {
    const markers = this.elements.chapterTimeline?.querySelectorAll('.chapter-marker');
    if (!markers) return;

    markers.forEach(marker => {
      if (marker.dataset.chapterId === chapterId) {
        marker.classList.add('active');
      } else {
        marker.classList.remove('active');
      }
    });
  }

  /**
   * 显示导出模态框
   */
  showExportModal() {
    showElement(this.elements.exportModal, 'flex');
  }

  /**
   * 隐藏导出模态框
   */
  hideExportModal() {
    hideElement(this.elements.exportModal);
  }

  /**
   * 更新导出进度
   * @param {number} progress - 0-100
   * @param {string} status
   * @param {string} message
   */
  updateExportProgress(progress, status, message) {
    const { exportProgressBar, exportPercent, exportStatus, exportMessage } = this.elements;

    if (exportProgressBar) {
      setStyles(exportProgressBar, { width: `${progress}%` });
    }

    if (exportPercent) {
      setContent(exportPercent, `${Math.round(progress)}%`);
    }

    if (exportStatus) {
      setContent(exportStatus, status);
    }

    if (exportMessage) {
      setContent(exportMessage, message);
    }
  }

  /**
   * 更新导出时间估算
   * @param {number} remainingMinutes
   */
  updateExportTime(remainingMinutes) {
    if (this.elements.exportTime) {
      if (remainingMinutes > 0) {
        setContent(this.elements.exportTime, `预计剩余时间: ${remainingMinutes} 分钟`);
      } else {
        setContent(this.elements.exportTime, '');
      }
    }
  }

  /**
   * 显示导出完成状态
   */
  showExportComplete() {
    const { cancelExportBtn, downloadVideoBtn } = this.elements;

    this.updateExportProgress(100, '导出完成！', '视频已成功导出');
    this.updateExportTime(0);

    if (cancelExportBtn) {
      cancelExportBtn.disabled = true;
    }

    if (downloadVideoBtn) {
      showElement(downloadVideoBtn);
    }
  }

  /**
   * 显示加载状态
   * @param {string} message
   */
  showLoading(message = '加载中...') {
    const { loadingOverlay } = this.elements;
    if (!loadingOverlay) return;

    const loadingText = loadingOverlay.querySelector('.loading-text');
    if (loadingText) {
      setContent(loadingText, message);
    }

    showElement(loadingOverlay, 'flex');
  }

  /**
   * 隐藏加载状态
   */
  hideLoading() {
    hideElement(this.elements.loadingOverlay);
  }

  /**
   * 获取导出设置
   * @returns {Object}
   */
  getExportSettings() {
    return {
      resolution: this.elements.exportResolution?.value || '1080p',
      format: this.elements.exportFormat?.value || 'mp4',
      quality: this.elements.exportQuality?.value || 'medium',
      includeSubtitles: this.elements.includeSubtitles?.checked || false
    };
  }

  /**
   * 设置控件启用状态
   * @param {boolean} enabled
   */
  setControlsEnabled(enabled) {
    const controls = [
      'playPauseBtn',
      'timelineSeek',
      'muteToggle',
      'fullscreenBtn',
      'exportVideoBtn',
      'backToEditorBtn'
    ];

    controls.forEach(name => {
      if (this.elements[name]) {
        this.elements[name].disabled = !enabled;
      }
    });
  }

  /**
   * 销毁UI管理器
   */
  destroy() {
    this.elements = {};
    this.callbacks = {};
    this.initialized = false;
  }
}