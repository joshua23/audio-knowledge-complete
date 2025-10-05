/**
 * 章节管理模块
 * 处理章节的增删改查和排序功能
 */

import { validateChapter, generateId, formatDuration } from '../shared/validation.js';
import { createElement, setContent, addEventListeners } from '../shared/dom-utils.js';
import { showNotification, showPrompt, showConfirm } from '../shared/notification.js';

/**
 * 章节管理器类
 */
export class ChapterManager {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    this.chapters = [];
    this.onUpdate = null; // 更新回调
    this.draggedItem = null;
  }

  /**
   * 初始化章节管理器
   * @param {Array} chapters - 初始章节数据
   * @param {Function} onUpdate - 更新回调函数
   */
  initialize(chapters = [], onUpdate = null) {
    this.chapters = chapters;
    this.onUpdate = onUpdate;
    this.render();
  }

  /**
   * 添加新章节
   * @param {Object} chapterData - 章节数据
   * @returns {Object} 新章节
   */
  addChapter(chapterData = {}) {
    const newChapter = {
      id: generateId('chapter'),
      title: '新章节',
      content: '请输入章节内容...',
      narration: '这是新章节的旁白文本',
      duration: 60,
      ...chapterData
    };

    // 验证章节数据
    const validation = validateChapter(newChapter);
    if (!validation.isValid) {
      showNotification('章节数据无效: ' + validation.errors.join(', '), 'error');
      return null;
    }

    this.chapters.push(newChapter);
    this.render();
    this.notifyUpdate();

    showNotification('章节已添加', 'success');
    return newChapter;
  }

  /**
   * 编辑章节
   * @param {string} chapterId
   * @param {Object} updates
   */
  async editChapter(chapterId, updates = null) {
    const chapter = this.chapters.find(ch => ch.id === chapterId);
    if (!chapter) {
      showNotification('章节未找到', 'error');
      return;
    }

    if (!updates) {
      // 显示编辑对话框
      const newTitle = await showPrompt('编辑章节标题:', chapter.title);
      if (newTitle === null) return; // 用户取消

      updates = { title: newTitle.trim() };
    }

    // 更新章节
    Object.assign(chapter, updates);

    // 验证更新后的数据
    const validation = validateChapter(chapter);
    if (!validation.isValid) {
      showNotification('更新失败: ' + validation.errors.join(', '), 'error');
      return;
    }

    this.render();
    this.notifyUpdate();
    showNotification('章节已更新', 'success');
  }

  /**
   * 删除章节
   * @param {string} chapterId
   */
  async deleteChapter(chapterId) {
    const chapter = this.chapters.find(ch => ch.id === chapterId);
    if (!chapter) {
      showNotification('章节未找到', 'error');
      return;
    }

    const confirmed = await showConfirm(
      `确定要删除章节 "${chapter.title}" 吗？`
    );

    if (!confirmed) return;

    this.chapters = this.chapters.filter(ch => ch.id !== chapterId);
    this.render();
    this.notifyUpdate();
    showNotification('章节已删除', 'info');
  }

  /**
   * 移动章节位置
   * @param {string} chapterId
   * @param {number} newIndex
   */
  moveChapter(chapterId, newIndex) {
    const currentIndex = this.chapters.findIndex(ch => ch.id === chapterId);
    if (currentIndex === -1) return;

    const [movedChapter] = this.chapters.splice(currentIndex, 1);
    this.chapters.splice(newIndex, 0, movedChapter);

    this.render();
    this.notifyUpdate();
  }

  /**
   * 设置章节列表
   * @param {Array} chapters
   */
  setChapters(chapters) {
    console.log('[ChapterManager] 📝 setChapters 被调用，章节数量:', chapters?.length);
    this.chapters = chapters;
    console.log('[ChapterManager] 🎨 开始渲染章节...');
    this.render();
    console.log('[ChapterManager] 📢 通知更新...');
    this.notifyUpdate();
    console.log('[ChapterManager] ✅ setChapters 完成');
  }

  /**
   * 获取章节列表
   * @returns {Array}
   */
  getChapters() {
    return this.chapters;
  }

  /**
   * 清空所有章节
   */
  async clearChapters() {
    if (this.chapters.length === 0) return;

    const confirmed = await showConfirm('确定要清空所有章节吗？');
    if (!confirmed) return;

    this.chapters = [];
    this.render();
    this.notifyUpdate();
    showNotification('所有章节已清空', 'info');
  }

  /**
   * 渲染章节列表
   */
  render() {
    console.log('[ChapterManager] 🎬 render 被调用');

    if (!this.container) {
      console.error('[ChapterManager] ❌ container 不存在');
      return;
    }

    console.log('[ChapterManager] 📊 章节数量:', this.chapters.length);

    if (this.chapters.length === 0) {
      console.log('[ChapterManager] 🔳 渲染空状态');
      this.renderEmptyState();
      return;
    }

    console.log('[ChapterManager] 🔨 创建章节元素...');
    const chapterElements = this.chapters.map((chapter, index) => {
      console.log(`[ChapterManager] 创建章节 ${index + 1}: ${chapter.title}`);
      return this.createChapterElement(chapter, index);
    });

    console.log('[ChapterManager] 🧹 清空容器并插入新元素...');
    setContent(this.container, '', true);
    chapterElements.forEach(el => this.container.appendChild(el));

    console.log('[ChapterManager] 🎯 初始化拖拽功能...');
    // 初始化拖拽功能
    this.initializeDragAndDrop();

    console.log('[ChapterManager] ✅ render 完成');
  }

  /**
   * 渲染空状态
   */
  renderEmptyState() {
    const emptyStateHTML = `
      <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="2"
                stroke="currentColor" stroke-width="2" opacity="0.3"/>
          <path d="M9 9H15M9 12H15M9 15H12"
                stroke="currentColor" stroke-width="2" opacity="0.3"/>
        </svg>
        <p>暂无章节</p>
        <p class="text-muted">点击"AI智能解析"自动生成章节结构</p>
      </div>
    `;

    setContent(this.container, emptyStateHTML, true);
  }

  /**
   * 创建章节元素
   * @param {Object} chapter
   * @param {number} index
   * @returns {HTMLElement}
   */
  createChapterElement(chapter, index) {
    const element = createElement('div', 'chapter-item', {
      draggable: 'true',
      dataset: { chapterId: chapter.id }
    });

    // 创建章节头部
    const header = createElement('div', 'chapter-header');

    const number = createElement('span', 'chapter-number');
    number.textContent = (index + 1).toString();

    const title = createElement('h4', 'chapter-title');
    title.textContent = chapter.title;

    const duration = createElement('span', 'chapter-duration');
    duration.textContent = formatDuration(chapter.duration);

    header.appendChild(number);
    header.appendChild(title);
    header.appendChild(duration);

    // 创建内容预览
    const content = createElement('div', 'chapter-content');
    // 兼容新旧数据格式：content 可能是字符串或对象
    let contentText = '';
    if (typeof chapter.content === 'string') {
      // 旧格式：content 是字符串
      contentText = chapter.content.substring(0, 100);
      content.textContent = contentText + (chapter.content.length > 100 ? '...' : '');
    } else if (typeof chapter.content === 'object' && chapter.content !== null) {
      // 新格式：content 是对象，显示布局类型和主标题
      const layoutType = chapter.layoutType || '未知布局';
      const mainTitle = chapter.content.mainTitle || '';
      contentText = `[${layoutType}] ${mainTitle}`;
      content.textContent = contentText.substring(0, 100) + (contentText.length > 100 ? '...' : '');
    } else {
      content.textContent = '无内容';
    }

    // 创建操作按钮
    const actions = createElement('div', 'chapter-actions');

    const editBtn = createElement('button', ['btn', 'btn-secondary', 'btn-small']);
    editBtn.textContent = '编辑';
    addEventListeners(editBtn, {
      click: () => this.editChapter(chapter.id)
    });

    const deleteBtn = createElement('button', ['btn', 'btn-secondary', 'btn-small']);
    deleteBtn.textContent = '删除';
    addEventListeners(deleteBtn, {
      click: () => this.deleteChapter(chapter.id)
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    // 组装元素
    element.appendChild(header);
    element.appendChild(content);
    element.appendChild(actions);

    return element;
  }

  /**
   * 初始化拖拽排序功能
   */
  initializeDragAndDrop() {
    const items = this.container.querySelectorAll('.chapter-item');

    items.forEach(item => {
      // 拖拽开始
      item.addEventListener('dragstart', (e) => {
        this.draggedItem = item;
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });

      // 拖拽结束
      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        this.draggedItem = null;
        this.updateChapterOrder();
      });

      // 拖拽经过
      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        if (this.draggedItem && this.draggedItem !== item) {
          const rect = item.getBoundingClientRect();
          const midpoint = rect.top + rect.height / 2;

          if (e.clientY < midpoint) {
            this.container.insertBefore(this.draggedItem, item);
          } else {
            this.container.insertBefore(this.draggedItem, item.nextSibling);
          }
        }
      });

      // 防止默认拖放行为
      item.addEventListener('drop', (e) => {
        e.preventDefault();
      });
    });
  }

  /**
   * 更新章节顺序（拖拽后）
   */
  updateChapterOrder() {
    const items = this.container.querySelectorAll('.chapter-item');
    const newOrder = [];

    items.forEach(item => {
      const chapterId = item.dataset.chapterId;
      const chapter = this.chapters.find(ch => ch.id === chapterId);
      if (chapter) {
        newOrder.push(chapter);
      }
    });

    this.chapters = newOrder;
    this.notifyUpdate();
  }

  /**
   * 通知更新
   */
  notifyUpdate() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate(this.chapters);
    }
  }

  /**
   * 获取总时长
   * @returns {number}
   */
  getTotalDuration() {
    return this.chapters.reduce((sum, ch) => sum + (ch.duration || 0), 0);
  }

  /**
   * 批量导入章节
   * @param {Array} chapters
   */
  importChapters(chapters) {
    if (!Array.isArray(chapters)) {
      showNotification('导入数据格式错误', 'error');
      return;
    }

    const validChapters = [];
    const errors = [];

    chapters.forEach((chapter, index) => {
      const validation = validateChapter(chapter);
      if (validation.isValid) {
        validChapters.push({
          ...chapter,
          id: chapter.id || generateId('chapter')
        });
      } else {
        errors.push(`章节 ${index + 1}: ${validation.errors.join(', ')}`);
      }
    });

    if (errors.length > 0) {
      showNotification(`部分章节导入失败:\n${errors.join('\n')}`, 'warning');
    }

    if (validChapters.length > 0) {
      this.chapters = validChapters;
      this.render();
      this.notifyUpdate();
      showNotification(`成功导入 ${validChapters.length} 个章节`, 'success');
    }
  }

  /**
   * 导出章节数据
   * @returns {Array}
   */
  exportChapters() {
    return this.chapters.map(chapter => ({
      title: chapter.title,
      content: chapter.content,
      narration: chapter.narration,
      duration: chapter.duration
    }));
  }
}