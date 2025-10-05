/**
 * 字幕渲染功能模块
 * 处理字幕的显示、样式和同步
 */

import { createElement, setStyles, setContent } from '../shared/dom-utils.js';

/**
 * 字幕渲染器类
 */
export class SubtitleRenderer {
  constructor(containerSelector, options = {}) {
    this.container = document.querySelector(containerSelector);
    this.subtitleElement = null;
    this.subtitles = [];
    this.currentSubtitle = null;
    this.enabled = true;
    this.style = this.getDefaultStyle();

    // 字幕延迟设置（正数=延后显示，负数=提前显示）
    // 用于修复字幕与音频不同步的问题
    this.subtitleDelay = options.subtitleDelay || 0;

    console.log(`[SubtitleRenderer] 字幕延迟设置: ${this.subtitleDelay}s`);
  }

  /**
   * 初始化字幕渲染器
   * @param {Array} chapters - 章节数据数组
   */
  async initialize(chapters = []) {
    console.log('[SubtitleRenderer] 开始初始化，章节数:', chapters.length);
    this.subtitles = await this.processSubtitles(chapters);
    this.createSubtitleElement();
    console.log('[SubtitleRenderer] 初始化完成，共', this.subtitles.length, '条字幕');
  }

  /**
   * 获取默认字幕样式
   * @returns {Object}
   */
  getDefaultStyle() {
    return {
      fontSize: '22px',
      fontFamily: 'Inter, "Microsoft YaHei", sans-serif',
      fontWeight: '600',
      color: '#FFFFFF',
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      padding: '12px 24px',
      borderRadius: '6px',
      textAlign: 'center',
      position: 'absolute',
      bottom: '40px',
      left: '50%',
      transform: 'translateX(-50%)',
      maxWidth: '90%',
      minHeight: 'auto',
      zIndex: '100',
      lineHeight: '1.5',
      textShadow: '1px 1px 3px rgba(0, 0, 0, 0.8), 0 0 8px rgba(0, 0, 0, 0.5)',
      whiteSpace: 'nowrap',
      overflow: 'visible'
    };
  }

  /**
   * 处理字幕数据（逐句显示模式）
   * @param {Array} chapters - 章节数据（包含narration）
   * @returns {Promise<Array>} 处理后的字幕数组
   */
  async processSubtitles(chapters) {
    const subtitles = [];
    let currentTime = 0;

    for (const chapter of chapters) {
      if (!chapter.narration) {
        currentTime += chapter.duration;
        continue;
      }

      // 获取音频实际时长
      let audioDuration = chapter.duration;
      if (chapter.audioBase64) {
        try {
          audioDuration = await this.getAudioDuration(chapter.audioBase64);
          console.log(`[SubtitleRenderer] 章节 "${chapter.title}" 音频实际时长: ${audioDuration.toFixed(2)}s`);
        } catch (error) {
          console.warn(`[SubtitleRenderer] 无法获取音频时长，使用默认duration: ${chapter.duration}s`);
        }
      }

      // 智能分句
      const sentences = this.smartSplitSentences(chapter.narration);
      console.log(`[SubtitleRenderer] 章节 "${chapter.title}" 分为 ${sentences.length} 句`);

      // 按字数比例分配时间
      const totalChars = sentences.reduce((sum, s) => sum + s.length, 0);
      let sentenceStartTime = currentTime;

      sentences.forEach((sentence, index) => {
        const charRatio = sentence.length / totalChars;
        const sentenceDuration = audioDuration * charRatio;

        const subtitle = {
          id: `subtitle-${chapter.id}-${index}`,
          text: sentence,
          startTime: sentenceStartTime,
          endTime: sentenceStartTime + sentenceDuration,
          chapterId: chapter.id
        };

        // 调试：显示字幕时间分配
        // console.log(`[SubtitleRenderer]   ${index + 1}. "${sentence}" (${sentence.length}字) → ${sentenceStartTime.toFixed(2)}s-${(sentenceStartTime + sentenceDuration).toFixed(2)}s`);

        subtitles.push(subtitle);
        sentenceStartTime += sentenceDuration;
      });

      currentTime += audioDuration;
    }

    console.log(`[SubtitleRenderer] 共生成 ${subtitles.length} 条字幕`);
    return subtitles;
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
   * 智能分句（优化的中文分句算法）
   * @param {string} text - 要分割的文本
   * @returns {Array<string>} 句子数组
   */
  smartSplitSentences(text) {
    // 第一步：按标点符号分割
    const sentences = text
      .split(/([。！？；…\n]+)/)
      .reduce((acc, item, index, array) => {
        if (index % 2 === 0 && item.trim()) {
          const punctuation = array[index + 1] || '';
          acc.push((item + punctuation).trim());
        }
        return acc;
      }, []);

    // 第二步：处理过长的句子（超过40字的句子按逗号分割）
    const processedSentences = [];
    const maxLength = 40;

    sentences.forEach(sentence => {
      if (sentence.length > maxLength && sentence.includes('，')) {
        // 按逗号分割长句
        const parts = sentence.split(/([，,、])/);
        let currentPart = '';

        for (let i = 0; i < parts.length; i += 2) {
          const text = parts[i];
          const punctuation = parts[i + 1] || '';
          const combined = text + punctuation;

          if ((currentPart + combined).length <= maxLength) {
            currentPart += combined;
          } else {
            if (currentPart.trim()) {
              processedSentences.push(currentPart.trim());
            }
            currentPart = combined;
          }
        }

        if (currentPart.trim()) {
          processedSentences.push(currentPart.trim());
        }
      } else {
        processedSentences.push(sentence);
      }
    });

    return processedSentences.filter(s => s.length > 0);
  }

  /**
   * 将文本分割成句子
   * @param {string} text
   * @returns {Array}
   */
  splitIntoSentences(text) {
    // 使用中文和英文的句子分割符
    const sentences = text.match(/[^。！？.!?]+[。！？.!?]*/g) || [text];

    // 进一步处理长句子
    const processedSentences = [];
    const maxLength = 50; // 每个字幕的最大字符数

    sentences.forEach(sentence => {
      sentence = sentence.trim();
      if (sentence.length > maxLength) {
        // 如果句子太长，按逗号或空格分割
        const parts = sentence.split(/[，,、]/);
        let currentPart = '';

        parts.forEach(part => {
          if ((currentPart + part).length <= maxLength) {
            currentPart += (currentPart ? '，' : '') + part;
          } else {
            if (currentPart) {
              processedSentences.push(currentPart);
            }
            currentPart = part;
          }
        });

        if (currentPart) {
          processedSentences.push(currentPart);
        }
      } else if (sentence) {
        processedSentences.push(sentence);
      }
    });

    return processedSentences;
  }

  /**
   * 创建字幕显示元素
   */
  createSubtitleElement() {
    if (!this.container) return;

    // 如果已存在，先移除
    if (this.subtitleElement) {
      this.subtitleElement.remove();
    }

    this.subtitleElement = createElement('div', 'subtitle-display');
    setStyles(this.subtitleElement, this.style);
    this.subtitleElement.style.display = 'none';

    this.container.appendChild(this.subtitleElement);
  }

  /**
   * 更新字幕显示
   * @param {number} currentTime - 当前播放时间（秒）
   */
  update(currentTime) {
    if (!this.enabled || !this.subtitleElement) return;

    // 应用字幕延迟（将当前时间减去延迟值来调整字幕显示时机）
    const adjustedTime = currentTime - this.subtitleDelay;

    // 查找当前应该显示的字幕
    const subtitle = this.subtitles.find(sub =>
      adjustedTime >= sub.startTime && adjustedTime < sub.endTime
    );

    if (subtitle) {
      if (subtitle.id !== this.currentSubtitle?.id) {
        console.log(`[SubtitleRenderer] ${currentTime.toFixed(2)}s: 显示字幕 "${subtitle.text}"`);
        this.showSubtitle(subtitle);
      }
    } else {
      if (this.currentSubtitle) {
        console.log(`[SubtitleRenderer] ${currentTime.toFixed(2)}s: 隐藏字幕`);
      }
      this.hideSubtitle();
    }
  }

  /**
   * 显示字幕
   * @param {Object} subtitle
   */
  showSubtitle(subtitle) {
    if (!this.subtitleElement) return;

    this.currentSubtitle = subtitle;
    setContent(this.subtitleElement, subtitle.text);
    this.subtitleElement.style.display = 'block';

    // 添加淡入动画
    this.subtitleElement.style.animation = 'fadeIn 0.3s ease';
  }

  /**
   * 隐藏字幕
   */
  hideSubtitle() {
    if (!this.subtitleElement) return;

    this.currentSubtitle = null;
    this.subtitleElement.style.display = 'none';
  }

  /**
   * 启用/禁用字幕
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.hideSubtitle();
    }
  }

  /**
   * 设置字幕延迟
   * @param {number} delay - 延迟时间（秒），正数=延后显示，负数=提前显示
   */
  setSubtitleDelay(delay) {
    this.subtitleDelay = delay;
    console.log(`[SubtitleRenderer] 字幕延迟已更新为: ${delay}s`);
  }

  /**
   * 切换字幕显示状态
   */
  toggle() {
    this.setEnabled(!this.enabled);
  }

  /**
   * 设置字幕样式
   * @param {Object} customStyle
   */
  setStyle(customStyle) {
    this.style = { ...this.style, ...customStyle };
    if (this.subtitleElement) {
      setStyles(this.subtitleElement, this.style);
    }
  }

  /**
   * 设置字幕大小
   * @param {string} size - 'small' | 'medium' | 'large'
   */
  setSize(size) {
    const sizes = {
      small: '18px',
      medium: '24px',
      large: '32px'
    };

    this.setStyle({ fontSize: sizes[size] || sizes.medium });
  }

  /**
   * 设置字幕位置
   * @param {string} position - 'top' | 'center' | 'bottom'
   */
  setPosition(position) {
    const positions = {
      top: { top: '80px', bottom: 'auto' },
      center: { top: '50%', bottom: 'auto', transform: 'translate(-50%, -50%)' },
      bottom: { top: 'auto', bottom: '80px' }
    };

    this.setStyle(positions[position] || positions.bottom);
  }

  /**
   * 设置字幕颜色
   * @param {string} textColor
   * @param {string} backgroundColor
   */
  setColors(textColor, backgroundColor) {
    this.setStyle({
      color: textColor,
      backgroundColor: backgroundColor
    });
  }

  /**
   * 获取指定时间的字幕文本
   * @param {number} time
   * @returns {string|null}
   */
  getSubtitleAt(time) {
    const subtitle = this.subtitles.find(sub =>
      time >= sub.startTime && time < sub.endTime
    );
    return subtitle ? subtitle.text : null;
  }

  /**
   * 导出字幕为SRT格式
   * @returns {string}
   */
  exportToSRT() {
    let srtContent = '';

    this.subtitles.forEach((subtitle, index) => {
      const startTime = this.formatSRTTime(subtitle.startTime);
      const endTime = this.formatSRTTime(subtitle.endTime);

      srtContent += `${index + 1}\n`;
      srtContent += `${startTime} --> ${endTime}\n`;
      srtContent += `${subtitle.text}\n\n`;
    });

    return srtContent;
  }

  /**
   * 格式化时间为SRT格式
   * @param {number} seconds
   * @returns {string}
   */
  formatSRTTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const millis = Math.floor((seconds % 1) * 1000);

    return `${hours.toString().padStart(2, '0')}:` +
           `${minutes.toString().padStart(2, '0')}:` +
           `${secs.toString().padStart(2, '0')},` +
           `${millis.toString().padStart(3, '0')}`;
  }

  /**
   * 导出字幕为VTT格式
   * @returns {string}
   */
  exportToVTT() {
    let vttContent = 'WEBVTT\n\n';

    this.subtitles.forEach(subtitle => {
      const startTime = this.formatVTTTime(subtitle.startTime);
      const endTime = this.formatVTTTime(subtitle.endTime);

      vttContent += `${startTime} --> ${endTime}\n`;
      vttContent += `${subtitle.text}\n\n`;
    });

    return vttContent;
  }

  /**
   * 格式化时间为VTT格式
   * @param {number} seconds
   * @returns {string}
   */
  formatVTTTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const millis = Math.floor((seconds % 1) * 1000);

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:` +
             `${minutes.toString().padStart(2, '0')}:` +
             `${secs.toString().padStart(2, '0')}.` +
             `${millis.toString().padStart(3, '0')}`;
    } else {
      return `${minutes.toString().padStart(2, '0')}:` +
             `${secs.toString().padStart(2, '0')}.` +
             `${millis.toString().padStart(3, '0')}`;
    }
  }

  /**
   * 清除所有字幕
   */
  clear() {
    this.subtitles = [];
    this.currentSubtitle = null;
    this.hideSubtitle();
  }

  /**
   * 销毁字幕渲染器
   */
  destroy() {
    if (this.subtitleElement) {
      this.subtitleElement.remove();
      this.subtitleElement = null;
    }
    this.subtitles = [];
    this.currentSubtitle = null;
  }
}

// 添加字幕动画样式
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  .subtitle-display {
    transition: opacity 0.3s ease;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  }

  /* 自定义滚动条样式 */
  .subtitle-display::-webkit-scrollbar {
    width: 6px;
  }

  .subtitle-display::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 3px;
  }

  .subtitle-display::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;
  }

  .subtitle-display::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.5);
  }
`;
document.head.appendChild(style);