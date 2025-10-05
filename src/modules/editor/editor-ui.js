/**
 * 编辑器UI交互模块
 * 处理编辑器页面的用户界面交互
 */

import {
  getElement,
  getElements,
  setContent,
  getFieldValue,
  setFieldValue,
  showElement,
  hideElement,
  addEventListeners,
  addEventToElements
} from '../shared/dom-utils.js';
import { formatDuration } from '../shared/validation.js';

/**
 * 编辑器UI管理器
 */
export class EditorUI {
  constructor() {
    this.elements = {};
    this.callbacks = {};
    this.initialized = false;
  }

  /**
   * 初始化UI元素和事件
   * @param {Object} callbacks - 回调函数集合
   */
  initialize(callbacks = {}) {
    this.callbacks = callbacks;
    this.cacheElements();
    this.setupEventListeners();
    this.initialized = true;
  }

  /**
   * 缓存DOM元素引用
   */
  cacheElements() {
    this.elements = {
      // 文本输入区域
      textInput: getElement('#textInput'),
      wordCount: getElement('#wordCount'),
      estimatedDuration: getElement('#estimatedDuration'),
      parseButton: getElement('#parseText'),
      clearButton: getElement('#clearText'),

      // 项目信息
      projectTitle: getElement('#projectTitle'),
      totalDuration: getElement('#totalDuration'),

      // 设置选项
      backgroundMusic: getElement('#backgroundMusic'),
      voiceSelection: getElement('#voiceSelection'),

      // 操作按钮
      saveButton: getElement('#saveProject'),
      generateButton: getElement('#generateVideo'),
      previewButton: getElement('#previewVideo'),
      addChapterButton: getElement('#addChapter'),

      // 面板和覆盖层
      settingsPanel: getElement('#settingsPanel'),
      assetsPanel: getElement('#assetsPanel'),
      loadingOverlay: getElement('#loadingOverlay'),

      // 导航标签
      navTabs: getElements('.nav-tab'),
      assetTabs: getElements('.asset-tab')
    };

    // Debug: 检查关键元素
    console.log('[EditorUI] 元素缓存完成:', {
      parseButton: !!this.elements.parseButton,
      textInput: !!this.elements.textInput,
      clearButton: !!this.elements.clearButton
    });

    // 如果关键元素缺失，打印警告
    if (!this.elements.parseButton) {
      console.error('[EditorUI] ❌ #parseText 按钮未找到！');
    }
    if (!this.elements.textInput) {
      console.error('[EditorUI] ❌ #textInput 输入框未找到！');
    }
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    const { elements, callbacks } = this;

    // 文本输入事件
    if (elements.textInput) {
      addEventListeners(elements.textInput, {
        input: () => {
          this.updateTextStats();
          if (callbacks.onTextChange) {
            callbacks.onTextChange(elements.textInput.value);
          }
        }
      });
    }

    // 解析按钮
    if (elements.parseButton) {
      console.log('[EditorUI] ✅ 绑定AI智能解析按钮点击事件');
      addEventListeners(elements.parseButton, {
        click: () => {
          console.log('[EditorUI] 🖱️ AI智能解析按钮被点击');
          if (callbacks.onParseText) {
            callbacks.onParseText(elements.textInput.value);
          } else {
            console.error('[EditorUI] ❌ onParseText 回调未定义');
          }
        }
      });
    } else {
      console.error('[EditorUI] ❌ 解析按钮不存在，无法绑定事件');
    }

    // 清空按钮
    if (elements.clearButton) {
      addEventListeners(elements.clearButton, {
        click: () => {
          if (callbacks.onClearText) {
            callbacks.onClearText();
          }
        }
      });
    }

    // 项目标题
    if (elements.projectTitle) {
      addEventListeners(elements.projectTitle, {
        input: (e) => {
          if (callbacks.onProjectTitleChange) {
            callbacks.onProjectTitleChange(e.target.value);
          }
        }
      });
    }

    // 保存按钮
    if (elements.saveButton) {
      addEventListeners(elements.saveButton, {
        click: () => {
          if (callbacks.onSaveProject) {
            callbacks.onSaveProject();
          }
        }
      });
    }

    // 生成视频按钮
    if (elements.generateButton) {
      addEventListeners(elements.generateButton, {
        click: () => {
          if (callbacks.onGenerateVideo) {
            callbacks.onGenerateVideo();
          }
        }
      });
    }

    // 预览按钮
    if (elements.previewButton) {
      addEventListeners(elements.previewButton, {
        click: () => {
          if (callbacks.onPreviewVideo) {
            callbacks.onPreviewVideo();
          }
        }
      });
    }

    // 添加章节按钮
    if (elements.addChapterButton) {
      addEventListeners(elements.addChapterButton, {
        click: () => {
          if (callbacks.onAddChapter) {
            callbacks.onAddChapter();
          }
        }
      });
    }

    // 设置变更事件
    if (elements.backgroundMusic) {
      addEventListeners(elements.backgroundMusic, {
        change: (e) => {
          if (callbacks.onSettingChange) {
            callbacks.onSettingChange('backgroundMusic', e.target.value);
          }
        }
      });
    }

    if (elements.voiceSelection) {
      addEventListeners(elements.voiceSelection, {
        change: (e) => {
          if (callbacks.onSettingChange) {
            callbacks.onSettingChange('voice', e.target.value);
          }
        }
      });
    }

    // 标签切换
    addEventToElements('.nav-tab', 'click', (e) => {
      this.handleTabSwitch(e);
    });

    addEventToElements('.asset-tab', 'click', (e) => {
      this.handleAssetTabSwitch(e);
    });

    // 键盘快捷键
    this.setupKeyboardShortcuts();
  }

  /**
   * 设置键盘快捷键
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + S 保存
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (this.callbacks.onSaveProject) {
          this.callbacks.onSaveProject();
        }
      }

      // Ctrl/Cmd + Enter 解析文本
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (this.callbacks.onParseText && this.elements.textInput) {
          this.callbacks.onParseText(this.elements.textInput.value);
        }
      }

      // Escape 关闭面板
      if (e.key === 'Escape') {
        this.closePanels();
      }
    });
  }

  /**
   * 更新文本统计信息
   */
  updateTextStats() {
    const text = this.elements.textInput?.value || '';
    const characters = text.length;
    const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    const estimatedMinutes = Math.ceil(characters / 150); // 中文每分钟150字

    if (this.elements.wordCount) {
      setContent(this.elements.wordCount, `${characters} 字`);
    }

    if (this.elements.estimatedDuration) {
      setContent(this.elements.estimatedDuration, `预计 ${estimatedMinutes} 分钟`);
    }
  }

  /**
   * 获取文本输入内容
   * @returns {string}
   */
  getTextInput() {
    return getFieldValue('#textInput');
  }

  /**
   * 设置文本输入内容
   * @param {string} text
   */
  setTextInput(text) {
    setFieldValue('#textInput', text);
    this.updateTextStats();
  }

  /**
   * 清空文本输入
   */
  clearTextInput() {
    this.setTextInput('');
  }

  /**
   * 更新项目信息显示
   * @param {Object} project
   */
  updateProjectInfo(project) {
    if (!project) return;

    if (this.elements.projectTitle) {
      this.elements.projectTitle.value = project.title || '';
    }

    if (this.elements.backgroundMusic) {
      this.elements.backgroundMusic.value = project.backgroundMusic || 'none';
    }

    if (this.elements.voiceSelection) {
      this.elements.voiceSelection.value = project.voice || 'zh-CN-XiaoxiaoNeural';
    }

    this.updateTotalDuration(project.totalDuration || 0);
  }

  /**
   * 更新总时长显示
   * @param {number} seconds
   */
  updateTotalDuration(seconds) {
    if (this.elements.totalDuration) {
      setContent(this.elements.totalDuration, formatDuration(seconds));
    }
  }

  /**
   * 处理标签切换
   * @param {Event} e
   */
  handleTabSwitch(e) {
    const tab = e.target;
    const tabName = tab.dataset.tab;

    // 更新活动标签
    this.elements.navTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    // 显示/隐藏面板
    if (tabName === 'settings') {
      showElement(this.elements.settingsPanel);
      hideElement(this.elements.assetsPanel);
    } else if (tabName === 'assets') {
      hideElement(this.elements.settingsPanel);
      showElement(this.elements.assetsPanel);
    } else {
      this.closePanels();
    }

    if (this.callbacks.onTabSwitch) {
      this.callbacks.onTabSwitch(tabName);
    }
  }

  /**
   * 处理素材标签切换
   * @param {Event} e
   */
  handleAssetTabSwitch(e) {
    const tab = e.target;
    const assetType = tab.dataset.type;

    // 更新活动标签
    this.elements.assetTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    if (this.callbacks.onAssetTabSwitch) {
      this.callbacks.onAssetTabSwitch(assetType);
    }
  }

  /**
   * 关闭所有面板
   */
  closePanels() {
    hideElement(this.elements.settingsPanel);
    hideElement(this.elements.assetsPanel);
  }

  /**
   * 显示加载状态
   * @param {string} message
   */
  showLoading(message = '加载中...') {
    const overlay = this.elements.loadingOverlay;
    if (!overlay) return;

    const loadingText = overlay.querySelector('.loading-text');
    if (loadingText) {
      loadingText.textContent = message;
    }

    showElement(overlay, 'flex');
  }

  /**
   * 更新加载文本
   * @param {string} message
   */
  updateLoadingText(message) {
    const loadingText = document.querySelector('.loading-text');
    if (loadingText) {
      loadingText.textContent = message;
    }
  }

  /**
   * 隐藏加载状态
   */
  hideLoading() {
    hideElement(this.elements.loadingOverlay);
  }

  /**
   * 启用/禁用按钮
   * @param {string} buttonName
   * @param {boolean} enabled
   */
  setButtonEnabled(buttonName, enabled) {
    const button = this.elements[buttonName + 'Button'];
    if (button) {
      button.disabled = !enabled;
    }
  }

  /**
   * 批量启用/禁用控件
   * @param {boolean} enabled
   */
  setControlsEnabled(enabled) {
    const controls = [
      'parseButton',
      'clearButton',
      'saveButton',
      'generateButton',
      'previewButton',
      'addChapterButton'
    ];

    controls.forEach(name => {
      const element = this.elements[name];
      if (element) {
        element.disabled = !enabled;
      }
    });
  }

  /**
   * 获取设置值
   * @returns {Object}
   */
  getSettings() {
    return {
      backgroundMusic: this.elements.backgroundMusic?.value || 'none',
      voice: this.elements.voiceSelection?.value || 'zh-CN-XiaoxiaoNeural'
    };
  }

  /**
   * 销毁UI管理器
   */
  destroy() {
    // 移除事件监听器
    this.elements = {};
    this.callbacks = {};
    this.initialized = false;
  }
}