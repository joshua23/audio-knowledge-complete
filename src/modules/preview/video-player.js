/**
 * 视频播放控制模块
 * 管理视频播放、暂停、进度控制等功能
 */

import { formatDuration } from '../shared/validation.js';
import { savePreviewState } from './preview-storage.js';

/**
 * 视频播放器类
 */
export class VideoPlayer {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    this.canvas = null;
    this.ctx = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 0;
    this.playbackInterval = null;
    this.currentChapter = null;
    this.chapters = [];
    this.onTimeUpdate = null;
    this.onChapterChange = null;
    this.onPlayStateChange = null;
    this.volume = 1;
    this.playbackSpeed = 1;

    // 音频相关
    this.audioElement = null;
    this.currentAudioChapter = null;
    this.audioStartTime = 0;
  }

  /**
   * 初始化播放器
   * @param {Object} config - 配置参数
   */
  async initialize(config = {}) {
    this.chapters = config.chapters || [];
    this.onTimeUpdate = config.onTimeUpdate;
    this.onChapterChange = config.onChapterChange;
    this.onPlayStateChange = config.onPlayStateChange;

    // 🔧 计算实际总时长（基于音频实际时长而非配置值）
    await this.calculateActualDuration();

    // 创建画布
    this.createCanvas();

    // 绘制初始帧
    this.drawFrame(0);

    console.log('Video player initialized with duration:', this.duration);
  }

  /**
   * 计算视频实际总时长（基于音频实际时长）
   */
  async calculateActualDuration() {
    let totalDuration = 0;

    for (const chapter of this.chapters) {
      let chapterDuration = chapter.duration;

      // 如果有音频数据，获取实际时长
      if (chapter.audioBase64) {
        try {
          const actualDuration = await this.getAudioDuration(chapter.audioBase64);
          chapterDuration = actualDuration;
          // 🔧 将实际时长保存到章节对象中
          chapter.actualDuration = actualDuration;
          console.log(`[VideoPlayer] 章节 "${chapter.title}" 实际时长: ${actualDuration.toFixed(2)}s (配置: ${chapter.duration}s)`);
        } catch (error) {
          console.warn(`[VideoPlayer] 无法获取章节音频时长，使用配置值: ${chapter.duration}s`);
          chapter.actualDuration = chapter.duration;
        }
      } else {
        chapter.actualDuration = chapter.duration;
      }

      totalDuration += chapterDuration;
    }

    this.duration = totalDuration;
  }

  /**
   * 获取音频实际时长
   * @param {string} audioBase64 - Base64音频数据
   * @returns {Promise<number>} 时长（秒）
   */
  async getAudioDuration(audioBase64) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();

      audio.addEventListener('loadedmetadata', () => {
        resolve(audio.duration);
      });

      audio.addEventListener('error', (error) => {
        reject(error);
      });

      audio.src = audioBase64;
    });
  }

  /**
   * 创建画布元素
   */
  createCanvas() {
    if (!this.container) return;

    // 移除占位符
    const placeholder = this.container.querySelector('.player-placeholder');
    if (placeholder) {
      placeholder.style.display = 'none';
    }

    // 创建canvas
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1920;
    this.canvas.height = 1080;
    this.canvas.style.maxWidth = '100%';
    this.canvas.style.maxHeight = '100%';
    this.canvas.style.width = 'auto';
    this.canvas.style.height = 'auto';
    this.canvas.style.objectFit = 'contain';
    this.canvas.style.backgroundColor = '#000';

    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
  }

  /**
   * 播放视频
   */
  play() {
    if (this.isPlaying) return;

    this.isPlaying = true;

    // 如果已经播放到结尾，从头开始
    if (this.currentTime >= this.duration) {
      this.currentTime = 0;
    }

    // 播放当前章节的音频
    const currentChapter = this.getCurrentChapterAtTime(this.currentTime);
    if (currentChapter) {
      this.playChapterAudio(currentChapter);
    }

    // 启动播放循环
    const frameInterval = 1000 / 60 / this.playbackSpeed; // 60fps
    let lastTime = performance.now();

    const animate = (currentTimestamp) => {
      if (!this.isPlaying) return;

      const deltaTime = currentTimestamp - lastTime;

      if (deltaTime >= frameInterval) {
        // 更新时间
        this.currentTime += (deltaTime / 1000) * this.playbackSpeed;

        // 检查是否到达结尾
        if (this.currentTime >= this.duration) {
          this.currentTime = this.duration;
          this.pause();
          return;
        }

        // 绘制帧
        this.drawFrame(this.currentTime);

        // 更新章节
        this.updateCurrentChapter();

        // 触发时间更新回调
        if (this.onTimeUpdate) {
          this.onTimeUpdate(this.currentTime);
        }

        lastTime = currentTimestamp;
      }

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);

    // 触发播放状态变更
    if (this.onPlayStateChange) {
      this.onPlayStateChange(true);
    }

    // 保存状态
    this.saveState();
  }

  /**
   * 暂停播放
   */
  pause() {
    if (!this.isPlaying) return;

    this.isPlaying = false;

    // 暂停音频
    if (this.audioElement) {
      this.audioElement.pause();
    }

    // 触发播放状态变更
    if (this.onPlayStateChange) {
      this.onPlayStateChange(false);
    }

    // 保存状态
    this.saveState();
  }

  /**
   * 切换播放/暂停
   */
  togglePlayPause() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  /**
   * 跳转到指定时间
   * @param {number} time - 目标时间（秒）
   */
  seek(time) {
    this.currentTime = Math.max(0, Math.min(time, this.duration));

    // 更新显示
    this.drawFrame(this.currentTime);
    this.updateCurrentChapter();

    // 🔧 同步音频到新位置
    this.syncAudioToCurrentTime();

    // 触发时间更新（更新字幕）
    if (this.onTimeUpdate) {
      this.onTimeUpdate(this.currentTime);
    }

    // 保存状态
    this.saveState();
  }

  /**
   * 跳转到指定进度
   * @param {number} progress - 进度百分比 (0-100)
   */
  seekToProgress(progress) {
    const time = (progress / 100) * this.duration;
    this.seek(time);
  }

  /**
   * 跳转到指定章节
   * @param {string} chapterId - 章节ID
   */
  seekToChapter(chapterId) {
    const chapterStartTime = this.getChapterStartTime(chapterId);
    if (chapterStartTime !== null) {
      this.seek(chapterStartTime);
    }
  }

  /**
   * 快进
   * @param {number} seconds - 快进秒数
   */
  forward(seconds = 5) {
    this.seek(this.currentTime + seconds);
  }

  /**
   * 快退
   * @param {number} seconds - 快退秒数
   */
  rewind(seconds = 5) {
    this.seek(this.currentTime - seconds);
  }

  /**
   * 设置播放速度
   * @param {number} speed - 播放速度倍数
   */
  setPlaybackSpeed(speed) {
    this.playbackSpeed = Math.max(0.25, Math.min(2, speed));
  }

  /**
   * 设置音量
   * @param {number} volume - 音量 (0-1)
   */
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));

    // 更新音频元素音量
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  /**
   * 静音切换
   */
  toggleMute() {
    if (this.volume > 0) {
      this.previousVolume = this.volume;
      this.setVolume(0);
    } else {
      this.setVolume(this.previousVolume || 1);
    }
  }

  /**
   * 绘制视频帧
   * @param {number} time - 当前时间
   */
  drawFrame(time) {
    if (!this.ctx) return;

    const chapter = this.getCurrentChapterAtTime(time);

    // 清空画布
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, 1920, 1080);

    if (chapter) {
      // 绘制背景渐变
      const gradient = this.ctx.createLinearGradient(0, 0, 1920, 1080);
      gradient.addColorStop(0, '#0a0a0b');
      gradient.addColorStop(1, '#1a1a1b');
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(0, 0, 1920, 1080);

      // 绘制章节标题
      this.ctx.fillStyle = '#00ff88';
      this.ctx.font = 'bold 80px Inter, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
      this.ctx.shadowBlur = 20;
      this.ctx.fillText(chapter.title, 960, 400);

      // 重置阴影
      this.ctx.shadowColor = 'transparent';
      this.ctx.shadowBlur = 0;

      // 绘制章节内容（简化显示）
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '40px Inter, sans-serif';

      // 兼容新旧数据格式
      let contentLines = [];
      if (typeof chapter.content === 'string') {
        // 旧格式：content 是字符串
        contentLines = chapter.content.split('\n');
      } else if (typeof chapter.content === 'object' && chapter.content !== null) {
        // 新格式：content 是对象，提取主要内容
        const mainTitle = chapter.content.mainTitle || '';
        const subtitle = chapter.content.subtitle || '';
        const keyPoints = chapter.content.keyPoints || [];
        const details = chapter.content.details || '';

        // 构建显示内容
        if (mainTitle) contentLines.push(mainTitle);
        if (subtitle) contentLines.push(subtitle);
        if (keyPoints.length > 0) {
          contentLines.push(...keyPoints.slice(0, 2)); // 只显示前2个要点
        } else if (details) {
          contentLines.push(details);
        }
      }

      // 显示最多3行内容
      const displayLines = contentLines.slice(0, 3);
      displayLines.forEach((line, index) => {
        const displayText = line.substring(0, 50) + (line.length > 50 ? '...' : '');
        this.ctx.fillText(displayText, 960, 500 + index * 60);
      });
    } else {
      // 显示默认画面
      this.ctx.fillStyle = '#00ff88';
      this.ctx.font = 'bold 60px Inter, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('视频预览', 960, 540);
    }
  }

  /**
   * 绘制进度条
   * @param {number} time
   */
  drawProgressBar(time) {
    const barWidth = 1720;
    const barHeight = 6;
    const barX = 100;
    const barY = 1050;

    // 背景
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.fillRect(barX, barY, barWidth, barHeight);

    // 进度
    const progress = this.duration > 0 ? (time / this.duration) : 0;
    this.ctx.fillStyle = '#00ff88';
    this.ctx.fillRect(barX, barY, barWidth * progress, barHeight);
  }

  /**
   * 获取当前时间的章节
   * @param {number} time
   * @returns {Object|null}
   */
  getCurrentChapterAtTime(time) {
    let accumulatedTime = 0;

    for (const chapter of this.chapters) {
      // 🔧 使用实际时长而不是配置时长
      const chapterDuration = chapter.actualDuration || chapter.duration;

      if (time >= accumulatedTime && time < accumulatedTime + chapterDuration) {
        return chapter;
      }
      accumulatedTime += chapterDuration;
    }

    return null;
  }

  /**
   * 更新当前章节
   */
  updateCurrentChapter() {
    const newChapter = this.getCurrentChapterAtTime(this.currentTime);

    if (newChapter && newChapter.id !== this.currentChapter?.id) {
      this.currentChapter = newChapter;

      // 播放新章节的音频
      if (this.isPlaying) {
        this.playChapterAudio(newChapter);
      }

      if (this.onChapterChange) {
        this.onChapterChange(newChapter);
      }
    }
  }

  /**
   * 播放章节音频
   * @param {Object} chapter
   */
  playChapterAudio(chapter) {
    // 停止当前音频
    this.stopAudio();

    // 检查章节是否有音频数据
    if (!chapter) {
      return;
    }

    // 优先使用Base64音频（持久化存储）
    if (chapter.audioBase64) {
      this.playAudioFromBase64(chapter, chapter.audioBase64);
      return;
    }

    // 备用：使用Blob音频（临时内存）
    if (chapter.audioBlob && chapter.audioBlob instanceof Blob) {
      this.playAudioFromBlob(chapter, chapter.audioBlob);
      return;
    }

    // 检查章节是否有旁白文本但没有音频
    if (chapter.narration && chapter.narration.trim().length > 0) {
      console.warn('[VideoPlayer] ⚠️ 章节有旁白文本但缺少音频:', chapter.title);
      console.warn('[VideoPlayer] 💡 提示: 请在编辑器中重新生成音频');
    } else {
      console.warn('[VideoPlayer] ⚠️ 章节无旁白文本和音频:', chapter.title);
      console.warn('[VideoPlayer] 💡 提示: 请在编辑器中为该章节添加旁白');
    }
  }

  /**
   * 从Base64播放音频
   * @param {Object} chapter
   * @param {string} base64Audio
   */
  playAudioFromBase64(chapter, base64Audio) {
    try {
      // 创建音频元素
      this.audioElement = new Audio();
      this.audioElement.volume = this.volume;

      // 直接使用Base64作为src
      this.audioElement.src = base64Audio;

      // 记录音频开始时间
      const chapterStartTime = this.getChapterStartTime(chapter.id);
      this.audioStartTime = chapterStartTime;
      this.currentAudioChapter = chapter;

      // 计算音频应该从哪里开始播放
      const audioOffset = this.currentTime - chapterStartTime;
      if (audioOffset > 0) {
        this.audioElement.currentTime = audioOffset;
      }

      // 播放音频
      this.audioElement.play()
        .then(() => {
          console.log('[VideoPlayer] ✅ 播放音频:', chapter.title);
        })
        .catch(error => {
          console.error('[VideoPlayer] ❌ 音频播放失败:', error);
        });

      // 音频结束时清理
      this.audioElement.addEventListener('ended', () => {
        this.stopAudio();
      });

    } catch (error) {
      console.error('[VideoPlayer] ❌ 创建音频失败:', error);
    }
  }

  /**
   * 从Blob播放音频
   * @param {Object} chapter
   * @param {Blob} audioBlob
   */
  playAudioFromBlob(chapter, audioBlob) {
    try {
      // 创建音频元素
      this.audioElement = new Audio();
      this.audioElement.volume = this.volume;

      // 从Blob创建URL
      const audioUrl = URL.createObjectURL(audioBlob);
      this.audioElement.src = audioUrl;

      // 记录音频开始时间
      const chapterStartTime = this.getChapterStartTime(chapter.id);
      this.audioStartTime = chapterStartTime;
      this.currentAudioChapter = chapter;

      // 计算音频应该从哪里开始播放
      const audioOffset = this.currentTime - chapterStartTime;
      if (audioOffset > 0) {
        this.audioElement.currentTime = audioOffset;
      }

      // 播放音频
      this.audioElement.play()
        .then(() => {
          console.log('[VideoPlayer] ✅ 播放音频(Blob):', chapter.title);
        })
        .catch(error => {
          console.error('[VideoPlayer] ❌ 音频播放失败:', error);
        });

      // 音频结束时清理
      this.audioElement.addEventListener('ended', () => {
        this.stopAudio();
      });

    } catch (error) {
      console.error('[VideoPlayer] ❌ 创建音频失败:', error);
    }
  }

  /**
   * 停止音频播放
   */
  stopAudio() {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
      this.audioElement = null;
      this.currentAudioChapter = null;
      this.audioStartTime = 0;
    }
  }

  /**
   * 同步音频到当前时间位置
   * 用于处理用户拖动进度条或点击跳转的情况
   */
  syncAudioToCurrentTime() {
    // 获取当前时间对应的章节
    const currentChapter = this.getCurrentChapterAtTime(this.currentTime);

    if (!currentChapter) {
      // 当前时间没有对应章节，停止音频
      this.stopAudio();
      return;
    }

    // 获取章节开始时间
    const chapterStartTime = this.getChapterStartTime(currentChapter.id);

    // 检查是否需要切换到新章节
    const needNewChapter = !this.currentAudioChapter ||
                          this.currentAudioChapter.id !== currentChapter.id;

    if (needNewChapter) {
      // 切换到新章节
      console.log(`[VideoPlayer] 🔄 切换音频章节: ${currentChapter.title}`);

      if (this.isPlaying) {
        // 如果正在播放，播放新章节音频
        this.playChapterAudio(currentChapter);
      } else {
        // 如果暂停状态，只停止旧音频
        this.stopAudio();
      }
    } else {
      // 同一章节内跳转，调整音频播放位置
      if (this.audioElement && this.isPlaying) {
        const audioOffset = this.currentTime - chapterStartTime;

        // 确保偏移量在有效范围内
        if (audioOffset >= 0 && audioOffset < currentChapter.duration) {
          console.log(`[VideoPlayer] ⏩ 音频跳转到: ${audioOffset.toFixed(2)}s`);
          this.audioElement.currentTime = audioOffset;
        } else {
          // 偏移量无效，重新播放章节音频
          this.playChapterAudio(currentChapter);
        }
      } else if (!this.isPlaying) {
        // 暂停状态下的跳转，停止音频
        this.stopAudio();
      }
    }
  }

  /**
   * 获取章节开始时间
   * @param {string} chapterId
   * @returns {number|null}
   */
  getChapterStartTime(chapterId) {
    let accumulatedTime = 0;

    for (const chapter of this.chapters) {
      if (chapter.id === chapterId) {
        return accumulatedTime;
      }
      // 🔧 使用实际时长而不是配置时长
      accumulatedTime += chapter.actualDuration || chapter.duration;
    }

    return null;
  }

  /**
   * 获取当前时间
   * @returns {number}
   */
  getCurrentTime() {
    return this.currentTime;
  }

  /**
   * 获取总时长
   * @returns {number}
   */
  getDuration() {
    return this.duration;
  }

  /**
   * 获取播放进度百分比
   * @returns {number}
   */
  getProgress() {
    return this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
  }

  /**
   * 获取播放状态
   * @returns {boolean}
   */
  getIsPlaying() {
    return this.isPlaying;
  }

  /**
   * 保存播放器状态
   */
  saveState() {
    savePreviewState({
      currentTime: this.currentTime,
      isPlaying: this.isPlaying,
      volume: this.volume,
      currentChapter: this.currentChapter?.id || null
    });
  }

  /**
   * 恢复播放器状态
   * @param {Object} state
   */
  restoreState(state) {
    if (!state) return;

    if (typeof state.currentTime === 'number') {
      this.seek(state.currentTime);
    }

    if (typeof state.volume === 'number') {
      this.setVolume(state.volume);
    }

    if (state.isPlaying && !this.isPlaying) {
      this.play();
    }
  }

  /**
   * 进入全屏模式
   */
  enterFullscreen() {
    if (this.container && this.container.requestFullscreen) {
      this.container.requestFullscreen();
    }
  }

  /**
   * 退出全屏模式
   */
  exitFullscreen() {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }

  /**
   * 切换全屏模式
   */
  toggleFullscreen() {
    if (document.fullscreenElement) {
      this.exitFullscreen();
    } else {
      this.enterFullscreen();
    }
  }

  /**
   * 销毁播放器
   */
  destroy() {
    this.pause();
    this.stopAudio();

    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.canvas = null;
    this.ctx = null;
    this.chapters = [];
  }
}