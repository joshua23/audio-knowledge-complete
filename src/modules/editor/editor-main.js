/**
 * 编辑器主入口
 * 组装各个模块，协调功能
 */

import { EditorUI } from './editor-ui.js';
import { ChapterManager } from './chapter-manager.js';
import { parseTextWithAI, aiParser } from './gemini-parser.js';
import {
  createProject,
  saveProject,
  loadProject,
  saveDraft,
  isAutoSaveEnabled
} from './project-storage.js';
import { showNotification, showLoading, hideLoading, showConfirm } from '../shared/notification.js';
import { validateProject } from '../shared/validation.js';
import { generateChapterAudio, azureTTS } from '../audio/azure-tts.js';

/**
 * 编辑器应用主类
 */
class EditorApp {
  constructor() {
    this.ui = new EditorUI();
    this.chapterManager = new ChapterManager('#chapterList');
    this.currentProject = null;
    this.autoSaveTimer = null;
    this.isDirty = false; // 是否有未保存的更改
  }

  /**
   * 初始化应用
   */
  async initialize() {
    console.log('[EditorApp] 🚀 开始初始化编辑器应用...');

    // 加载或创建项目
    this.loadOrCreateProject();

    // 初始化UI
    console.log('[EditorApp] 📱 初始化UI并绑定回调函数...');
    this.ui.initialize({
      onTextChange: (text) => this.handleTextChange(text),
      onParseText: (text) => {
        console.log('[EditorApp] 📝 onParseText 回调被调用');
        this.handleParseText(text);
      },
      onClearText: () => this.handleClearText(),
      onProjectTitleChange: (title) => this.handleProjectTitleChange(title),
      onSaveProject: () => this.handleSaveProject(),
      onGenerateVideo: () => this.handleGenerateVideo(),
      onPreviewVideo: () => this.handlePreviewVideo(),
      onAddChapter: () => this.handleAddChapter(),
      onSettingChange: (key, value) => this.handleSettingChange(key, value),
      onTabSwitch: (tab) => this.handleTabSwitch(tab),
      onAssetTabSwitch: (type) => this.handleAssetTabSwitch(type)
    });

    // 初始化章节管理器
    this.chapterManager.initialize(
      this.currentProject.chapters,
      (chapters) => this.handleChaptersUpdate(chapters)
    );

    // 更新UI显示
    this.updateUI();

    // 启动自动保存
    if (isAutoSaveEnabled()) {
      this.startAutoSave();
    }

    console.log('[EditorApp] ✅ 编辑器应用初始化成功！');
  }

  /**
   * 加载或创建项目
   */
  loadOrCreateProject() {
    // 尝试加载已保存的项目
    const savedProject = loadProject();

    if (savedProject) {
      this.currentProject = savedProject;
      console.log('Loaded existing project:', savedProject.title);
    } else {
      // 创建新项目
      this.currentProject = createProject({
        title: '我的视频项目'
      });
      console.log('Created new project');
    }
  }

  /**
   * 更新UI显示
   */
  updateUI() {
    // 更新项目信息
    this.ui.updateProjectInfo(this.currentProject);

    // 更新总时长
    const totalDuration = this.currentProject.chapters.reduce(
      (sum, ch) => sum + ch.duration,
      0
    );
    this.ui.updateTotalDuration(totalDuration);
  }

  /**
   * 处理文本变化
   * @param {string} text
   */
  handleTextChange(text) {
    this.isDirty = true;
    // 可以在这里添加实时字数统计等功能
  }

  /**
   * 处理文本解析
   * @param {string} text
   */
  async handleParseText(text) {
    console.log('[EditorApp] 🔍 handleParseText 被调用，文本长度:', text?.length);

    if (!text || text.trim().length === 0) {
      console.error('[EditorApp] ❌ 文本为空');
      showNotification('请先输入文本内容', 'error');
      return;
    }

    // 检查 Gemini API 配置
    if (!aiParser.isConfigured()) {
      console.error('[EditorApp] ❌ Gemini API 未配置');
      showNotification('请先配置 Gemini API Key', 'error');
      return;
    }

    console.log('[EditorApp] ✅ Gemini API 已配置，开始解析...');

    // 显示加载状态
    const loading = showLoading('使用 Gemini AI 智能解析中...');

    try {
      // 使用 Gemini AI 解析
      console.log('[EditorApp] 🤖 调用 Gemini AI 解析文本...');
      const parsedData = await parseTextWithAI(text);
      console.log('[EditorApp] ✅ Gemini AI 解析完成，章节数量:', parsedData.chapters.length);

      // 更新章节
      this.currentProject.chapters = parsedData.chapters.map((ch, index) => ({
        id: `ch-${Date.now()}-${index}`,
        ...ch
      }));
      this.currentProject.totalDuration = parsedData.totalDuration;
      console.log('[EditorApp] 📋 项目章节已更新:', this.currentProject.chapters);

      // 更新章节管理器
      console.log('[EditorApp] 🔄 调用 chapterManager.setChapters...');
      this.chapterManager.setChapters(this.currentProject.chapters);

      // 更新UI
      console.log('[EditorApp] 🎨 更新UI...');
      this.updateUI();

      // 自动保存
      this.saveProjectData();

      loading.hide();
      showNotification('AI 智能解析成功！', 'success');

      // 生成旁白音频
      await this.generateNarrationAudio();

    } catch (error) {
      loading.hide();
      console.error('[EditorApp] ❌ Gemini AI 解析失败:', error);
      showNotification(`AI 解析失败: ${error.message}`, 'error');
    }
  }

  /**
   * 生成旁白音频
   */
  async generateNarrationAudio() {
    const chapters = this.currentProject.chapters;

    if (!chapters || chapters.length === 0) {
      console.log('[EditorApp] 无章节，跳过音频生成');
      return;
    }

    // 检查 Azure TTS 配置
    if (!azureTTS.isConfigured()) {
      console.warn('[EditorApp] ⚠️ Azure TTS 未配置，跳过音频生成');
      showNotification('Azure TTS 未配置，无法生成旁白音频', 'warning');
      return;
    }

    console.log('[EditorApp] 🎤 开始生成旁白音频...');

    const loading = showLoading(`正在生成旁白音频 (0/${chapters.length})...`);

    try {
      const results = await generateChapterAudio(
        chapters,
        'zh-CN-XiaoxiaoNeural',
        (current, total) => {
          loading.updateText(`正在生成旁白音频 (${current}/${total})...`);
        }
      );

      const successCount = results.filter(r => r.success).length;

      loading.hide();

      if (successCount === chapters.length) {
        showNotification(`✅ 旁白音频生成完成！(${successCount}/${chapters.length})`, 'success');
      } else if (successCount > 0) {
        showNotification(`⚠️ 部分音频生成成功 (${successCount}/${chapters.length})`, 'warning');
      } else {
        showNotification('❌ 音频生成失败', 'error');
      }

      console.log('[EditorApp] 🎤 音频生成结果:', results);

      // 将音频结果转换为Base64并保存到章节数据
      for (let index = 0; index < results.length; index++) {
        const result = results[index];
        if (result.success && this.currentProject.chapters[index]) {
          // 将Blob转换为Base64字符串
          const base64Audio = await this.blobToBase64(result.audioBlob);
          this.currentProject.chapters[index].audioBase64 = base64Audio;
          this.currentProject.chapters[index].audioSize = result.size;

          console.log(`[EditorApp] ✅ 章节 ${index + 1} 音频已转换为Base64`);
        }
      }

      // 保存项目数据
      this.saveProjectData();

    } catch (error) {
      loading.hide();
      console.error('[EditorApp] ❌ 音频生成失败:', error);
      showNotification(`音频生成失败: ${error.message}`, 'error');
    }
  }

  /**
   * 将Blob转换为Base64字符串
   * @param {Blob} blob
   * @returns {Promise<string>}
   */
  async blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * 处理清空文本
   */
  async handleClearText() {
    const text = this.ui.getTextInput();
    if (!text || text.trim().length === 0) return;

    const confirmed = await showConfirm('确定要清空所有文本内容吗？');
    if (!confirmed) return;

    this.ui.clearTextInput();
    this.currentProject.chapters = [];
    this.chapterManager.setChapters([]);
    this.updateUI();
    this.saveProjectData();
  }

  /**
   * 处理项目标题变更
   * @param {string} title
   */
  handleProjectTitleChange(title) {
    this.currentProject.title = title;
    this.isDirty = true;
  }

  /**
   * 处理保存项目
   */
  handleSaveProject() {
    if (this.saveProjectData()) {
      this.isDirty = false;
      showNotification('项目已保存', 'success');
    } else {
      showNotification('保存失败', 'error');
    }
  }

  /**
   * 保存项目数据
   * @returns {boolean}
   */
  saveProjectData() {
    return saveProject(this.currentProject);
  }

  /**
   * 处理生成视频
   */
  async handleGenerateVideo() {
    // 验证项目
    const validation = validateProject(this.currentProject);
    if (!validation.isValid) {
      showNotification('项目验证失败：' + validation.errors.join(', '), 'error');
      return;
    }

    if (this.currentProject.chapters.length === 0) {
      showNotification('请先解析文本或添加章节', 'error');
      return;
    }

    const loading = showLoading('正在生成旁白音频...');

    try {
      // 模拟音频生成过程
      for (let i = 0; i < this.currentProject.chapters.length; i++) {
        const progress = Math.round((i + 1) / this.currentProject.chapters.length * 100);
        loading.updateText(`正在生成旁白音频... ${progress}%`);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // 保存项目
      this.saveProjectData();
      this.isDirty = false; // 重置未保存标志

      loading.hide();
      showNotification('音频生成完成！正在跳转到预览页面...', 'success');

      // 跳转到预览页面
      setTimeout(() => {
        window.location.href = `preview.html?project=${this.currentProject.id}`;
      }, 2000);

    } catch (error) {
      loading.hide();
      console.error('Generation error:', error);
      showNotification('生成失败：' + error.message, 'error');
    }
  }

  /**
   * 处理预览视频
   */
  handlePreviewVideo() {
    if (this.currentProject.chapters.length === 0) {
      showNotification('请先添加章节内容', 'error');
      return;
    }

    // 保存当前项目
    this.saveProjectData();
    this.isDirty = false; // 重置未保存标志

    // 跳转到预览页面
    window.location.href = `preview.html?project=${this.currentProject.id}&mode=preview`;
  }

  /**
   * 处理添加章节
   */
  handleAddChapter() {
    this.chapterManager.addChapter();
  }

  /**
   * 处理章节更新
   * @param {Array} chapters
   */
  handleChaptersUpdate(chapters) {
    this.currentProject.chapters = chapters;
    this.currentProject.totalDuration = chapters.reduce(
      (sum, ch) => sum + ch.duration,
      0
    );
    this.updateUI();
    this.isDirty = true;

    // 触发自动保存
    if (isAutoSaveEnabled()) {
      this.triggerAutoSave();
    }
  }

  /**
   * 处理设置变更
   * @param {string} key
   * @param {any} value
   */
  handleSettingChange(key, value) {
    this.currentProject[key] = value;
    this.isDirty = true;
    this.triggerAutoSave();
  }

  /**
   * 处理标签切换
   * @param {string} tab
   */
  handleTabSwitch(tab) {
    console.log('Switched to tab:', tab);
    // 可以在这里添加标签切换的额外逻辑
  }

  /**
   * 处理素材标签切换
   * @param {string} type
   */
  handleAssetTabSwitch(type) {
    console.log('Switched to asset type:', type);
    this.loadAssets(type);
  }

  /**
   * 加载素材
   * @param {string} type
   */
  loadAssets(type) {
    // TODO: 实现素材加载逻辑
    console.log('Loading assets of type:', type);
  }

  /**
   * 启动自动保存
   */
  startAutoSave() {
    // 每30秒自动保存一次
    this.autoSaveTimer = setInterval(() => {
      if (this.isDirty) {
        saveDraft(this.currentProject);
        console.log('Auto-saved draft');
      }
    }, 30000);
  }

  /**
   * 触发自动保存（防抖）
   */
  triggerAutoSave() {
    if (!isAutoSaveEnabled()) return;

    // 清除之前的定时器
    if (this.autoSaveDebounce) {
      clearTimeout(this.autoSaveDebounce);
    }

    // 设置新的定时器（3秒后保存）
    this.autoSaveDebounce = setTimeout(() => {
      saveDraft(this.currentProject);
      console.log('Auto-saved after change');
    }, 3000);
  }

  /**
   * 停止自动保存
   */
  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
    if (this.autoSaveDebounce) {
      clearTimeout(this.autoSaveDebounce);
      this.autoSaveDebounce = null;
    }
  }

  /**
   * 销毁应用
   */
  destroy() {
    this.stopAutoSave();
    this.ui.destroy();
    console.log('Editor App destroyed');
  }
}

// 创建并初始化应用实例
const editorApp = new EditorApp();

// DOM加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    editorApp.initialize();
  });
} else {
  editorApp.initialize();
}

// 导出应用实例（用于调试）
window.editorApp = editorApp;

// 页面卸载时清理
window.addEventListener('beforeunload', (e) => {
  // 如果有未保存的更改，提醒用户
  if (editorApp.isDirty) {
    e.preventDefault();
    e.returnValue = '您有未保存的更改，确定要离开吗？';
  }
});

export default editorApp;