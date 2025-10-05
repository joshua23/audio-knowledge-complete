// Editor page JavaScript
// Mock AI Parser (removed TypeScript dependencies for demo)
// In production, this would connect to actual Claude API

// Global state
let currentProject = {
  id: Date.now().toString(),
  title: '我的视频项目',
  chapters: [],
  totalDuration: 0,
  backgroundMusic: 'none',
  voice: 'zh-CN-XiaoxiaoNeural',
  status: 'draft'
};

// DOM Elements - will be initialized after DOM loads
let textInput, wordCount, estimatedDuration, parseButton, clearButton;
let chapterList, generateButton, previewButton, saveButton, loadingOverlay;
let projectTitle, totalDuration, backgroundMusic, voiceSelection;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Get DOM elements
  textInput = document.getElementById('textInput');
  wordCount = document.getElementById('wordCount');
  estimatedDuration = document.getElementById('estimatedDuration');
  parseButton = document.getElementById('parseText');
  clearButton = document.getElementById('clearText');
  chapterList = document.getElementById('chapterList');
  generateButton = document.getElementById('generateVideo');
  previewButton = document.getElementById('previewVideo');
  saveButton = document.getElementById('saveProject');
  loadingOverlay = document.getElementById('loadingOverlay');
  projectTitle = document.getElementById('projectTitle');
  totalDuration = document.getElementById('totalDuration');
  backgroundMusic = document.getElementById('backgroundMusic');
  voiceSelection = document.getElementById('voiceSelection');

  // Check if critical elements exist
  if (!textInput || !parseButton || !chapterList) {
    return;
  }

  initializeEventListeners();
  loadProjectFromStorage();
  updateTextStats();
});

// Event Listeners
function initializeEventListeners() {
  // Text input events
  textInput.addEventListener('input', updateTextStats);
  parseButton.addEventListener('click', handleParseText);
  clearButton.addEventListener('click', handleClearText);

  // Project events
  projectTitle.addEventListener('input', (e) => {
    currentProject.title = e.target.value;
    saveProjectToStorage();
  });

  saveButton.addEventListener('click', handleSaveProject);
  generateButton.addEventListener('click', handleGenerateVideo);
  previewButton.addEventListener('click', handlePreviewVideo);

  // Settings events
  backgroundMusic.addEventListener('change', (e) => {
    currentProject.backgroundMusic = e.target.value;
    saveProjectToStorage();
  });

  voiceSelection.addEventListener('change', (e) => {
    currentProject.voice = e.target.value;
    saveProjectToStorage();
  });

  // Tab navigation
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', handleTabSwitch);
  });

  // Asset tabs
  document.querySelectorAll('.asset-tab').forEach(tab => {
    tab.addEventListener('click', handleAssetTabSwitch);
  });

  // Chapter add button
  const addChapterBtn = document.getElementById('addChapter');
  if (addChapterBtn) {
    addChapterBtn.addEventListener('click', handleAddChapter);
  }
}

// Text Statistics
function updateTextStats() {
  const text = textInput.value;
  const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
  const characters = text.length;
  const minutes = Math.ceil(words / 150); // Average speaking rate

  wordCount.textContent = `${characters} 字`;
  estimatedDuration.textContent = `预计 ${minutes} 分钟`;
}

// AI Text Parsing
async function handleParseText() {
  const text = textInput.value.trim();

  if (!text) {
    showNotification('请先输入文本内容', 'error');
    return;
  }

  showLoading('AI正在解析文本...');

  try {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Parse text into chapters
    const parsedData = mockParseText(text);

    hideLoading();

    currentProject.chapters = parsedData.chapters.map((ch, index) => ({
      id: `ch-${index}`,
      ...ch
    }));
    currentProject.totalDuration = parsedData.totalDuration;

    renderChapters();
    updateTotalDuration();
    showNotification('文本解析成功！', 'success');
    saveProjectToStorage();

  } catch (error) {
    hideLoading();
    console.error('Parse error:', error);
    showNotification('解析出错，请重试', 'error');
  }
}

// Mock text parser (simulates AI behavior)
function mockParseText(text) {
  // Split text into paragraphs
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);

  // Try to extract title from first paragraph
  let title = 'Untitled Video';
  let contentStart = 0;

  if (paragraphs.length > 0) {
    const firstPara = paragraphs[0];
    if (firstPara.length < 100) {
      title = firstPara;
      contentStart = 1;
    }
  }

  const chapters = [];
  const wordsPerMinute = 150;

  // Add opening chapter
  chapters.push({
    title: 'Opening',
    content: title,
    narration: `欢迎观看关于${title}的介绍视频`,
    duration: 10
  });

  // Process paragraphs into chapters
  let currentChapter = {
    title: '',
    content: '',
    narration: '',
    wordCount: 0
  };

  for (let i = contentStart; i < paragraphs.length; i++) {
    const para = paragraphs[i];
    const words = para.split(/\s+/).length;

    // Check if paragraph looks like a heading
    const isHeading = para.length < 100 && (
      para.match(/^(Chapter|第\d+章|Section|\d+\.|Part)/i) ||
      para.endsWith('：') ||
      para.endsWith(':')
    );

    if (isHeading && currentChapter.content) {
      // Save current chapter
      const duration = Math.round((currentChapter.wordCount / wordsPerMinute) * 60);
      chapters.push({
        title: currentChapter.title || `章节 ${chapters.length}`,
        content: currentChapter.content.trim(),
        narration: currentChapter.narration.trim(),
        duration: Math.max(30, Math.min(180, duration))
      });

      // Start new chapter
      currentChapter = {
        title: para.replace(/[：:]$/, ''),
        content: '',
        narration: '',
        wordCount: 0
      };
    } else {
      // Add to current chapter
      if (!currentChapter.title) {
        const firstWords = para.split(/\s+/).slice(0, 5).join(' ');
        currentChapter.title = firstWords + '...';
      }

      currentChapter.content += para + '\n\n';
      currentChapter.narration += para + ' ';
      currentChapter.wordCount += words;

      // Split if chapter is getting too long
      const currentDuration = (currentChapter.wordCount / wordsPerMinute) * 60;
      if (currentDuration >= 120 && chapters.length < 8) {
        const duration = Math.round(currentDuration);
        chapters.push({
          title: currentChapter.title || `章节 ${chapters.length}`,
          content: currentChapter.content.trim(),
          narration: currentChapter.narration.trim(),
          duration: Math.min(180, duration)
        });

        currentChapter = {
          title: '',
          content: '',
          narration: '',
          wordCount: 0
        };
      }
    }
  }

  // Add final chapter if there's content
  if (currentChapter.content) {
    const duration = Math.round((currentChapter.wordCount / wordsPerMinute) * 60);
    chapters.push({
      title: currentChapter.title || `章节 ${chapters.length}`,
      content: currentChapter.content.trim(),
      narration: currentChapter.narration.trim(),
      duration: Math.max(30, Math.min(180, duration))
    });
  }

  // If no chapters were created, create one from all content
  if (chapters.length === 1) { // Only opening exists
    const allContent = paragraphs.slice(contentStart).join('\n\n');
    const wordCount = allContent.split(/\s+/).length;
    const duration = Math.round((wordCount / wordsPerMinute) * 60);

    chapters.push({
      title: 'Main Content',
      content: allContent,
      narration: allContent,
      duration: Math.min(300, duration)
    });
  }

  // Add conclusion
  chapters.push({
    title: 'Conclusion',
    content: '感谢观看',
    narration: '感谢您观看本视频，希望对您有所帮助。',
    duration: 10
  });

  const totalDuration = chapters.reduce((sum, ch) => sum + ch.duration, 0);

  return {
    title,
    chapters,
    totalDuration
  };
}

// Chapter Management
function renderChapters() {
  if (currentProject.chapters.length === 0) {
    chapterList.innerHTML = `
      <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2" opacity="0.3"/>
          <path d="M9 9H15M9 12H15M9 15H12" stroke="currentColor" stroke-width="2" opacity="0.3"/>
        </svg>
        <p>暂无章节</p>
        <p class="text-muted">点击"AI智能解析"自动生成章节结构</p>
      </div>
    `;
    return;
  }

  chapterList.innerHTML = currentProject.chapters.map((chapter, index) => `
    <div class="chapter-item" data-chapter-id="${chapter.id}" draggable="true">
      <div class="chapter-header">
        <span class="chapter-number">${index + 1}</span>
        <h4 class="chapter-title">${chapter.title}</h4>
        <span class="chapter-duration">${formatDuration(chapter.duration)}</span>
      </div>
      <div class="chapter-content">${chapter.content}</div>
      <div class="chapter-actions">
        <button class="btn btn-secondary btn-small" onclick="editChapter('${chapter.id}')">编辑</button>
        <button class="btn btn-secondary btn-small" onclick="deleteChapter('${chapter.id}')">删除</button>
      </div>
    </div>
  `).join('');

  // Add drag and drop functionality
  initializeDragAndDrop();
}

function initializeDragAndDrop() {
  const items = chapterList.querySelectorAll('.chapter-item');
  let draggedItem = null;

  items.forEach(item => {
    item.addEventListener('dragstart', (e) => {
      draggedItem = item;
      item.classList.add('dragging');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      const afterElement = getDragAfterElement(chapterList, e.clientY);
      if (afterElement == null) {
        chapterList.appendChild(draggedItem);
      } else {
        chapterList.insertBefore(draggedItem, afterElement);
      }
    });
  });
}

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.chapter-item:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function handleAddChapter() {
  const newChapter = {
    id: `ch-${Date.now()}`,
    title: '新章节',
    content: '请输入章节内容...',
    duration: 60,
    narration: '这是新章节的旁白文本'
  };

  currentProject.chapters.push(newChapter);
  renderChapters();
  updateTotalDuration();
  saveProjectToStorage();
}

window.editChapter = function(chapterId) {
  const chapter = currentProject.chapters.find(ch => ch.id === chapterId);
  if (!chapter) return;

  // Create edit modal (simplified for demo)
  const title = prompt('编辑章节标题:', chapter.title);
  if (title !== null && title.trim()) {
    chapter.title = title.trim();
    renderChapters();
    saveProjectToStorage();
  }
};

window.deleteChapter = function(chapterId) {
  if (!confirm('确定要删除这个章节吗？')) return;

  currentProject.chapters = currentProject.chapters.filter(ch => ch.id !== chapterId);
  renderChapters();
  updateTotalDuration();
  saveProjectToStorage();
  showNotification('章节已删除', 'info');
};

// Video Generation
async function handleGenerateVideo() {
  if (currentProject.chapters.length === 0) {
    showNotification('请先解析文本或添加章节', 'error');
    return;
  }

  showLoading('正在生成旁白音频...');

  try {
    // Generate narration for each chapter
    const narrationTexts = currentProject.chapters.map(ch => ({
      id: ch.id,
      text: ch.narration
    }));

    const ttsConfig = {
      voice: currentProject.voice,
      language: 'zh-CN',
      speed: 1.0,
      pitch: 0
    };

    // In a real implementation, this would generate actual audio files
    // For demo, we'll simulate the process
    await simulateAudioGeneration(narrationTexts, ttsConfig);

    hideLoading();
    showNotification('音频生成完成！正在跳转到预览页面...', 'success');

    // Save project and navigate to preview
    saveProjectToStorage();
    setTimeout(() => {
      window.location.href = `preview.html?project=${currentProject.id}`;
    }, 2000);

  } catch (error) {
    hideLoading();
    console.error('Generation error:', error);
    showNotification('生成失败，请重试', 'error');
  }
}

async function simulateAudioGeneration(texts, config) {
  // Simulate audio generation with progress
  for (let i = 0; i < texts.length; i++) {
    const progress = Math.round((i + 1) / texts.length * 100);
    updateLoadingText(`正在生成旁白音频... ${progress}%`);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

// Preview
function handlePreviewVideo() {
  if (currentProject.chapters.length === 0) {
    showNotification('请先添加章节内容', 'error');
    return;
  }

  saveProjectToStorage();
  window.location.href = `preview.html?project=${currentProject.id}&mode=preview`;
}

// Clear text
function handleClearText() {
  if (!textInput.value.trim()) return;

  if (confirm('确定要清空所有文本内容吗？')) {
    textInput.value = '';
    currentProject.chapters = [];
    renderChapters();
    updateTextStats();
    updateTotalDuration();
    saveProjectToStorage();
  }
}

// Tab switching
function handleTabSwitch(e) {
  const tab = e.target;
  const tabName = tab.dataset.tab;

  // Update active tab
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');

  // Show/hide panels
  document.getElementById('settingsPanel').style.display = tabName === 'settings' ? 'block' : 'none';
  document.getElementById('assetsPanel').style.display = tabName === 'assets' ? 'block' : 'none';
}

function handleAssetTabSwitch(e) {
  const tab = e.target;
  const assetType = tab.dataset.type;

  document.querySelectorAll('.asset-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');

  // Load assets based on type
  loadAssets(assetType);
}

function loadAssets(type) {
  // Placeholder for asset loading
  const assetGrid = document.getElementById('assetGrid');
  assetGrid.innerHTML = `
    <div class="asset-upload">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
        <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2"/>
        <path d="M17 8L12 3L7 8" stroke="currentColor" stroke-width="2"/>
        <path d="M12 3V15" stroke="currentColor" stroke-width="2"/>
      </svg>
      <p>点击或拖拽上传${type === 'images' ? '图片' : type === 'music' ? '音乐' : 'Logo'}</p>
    </div>
  `;
}

// Storage
function saveProjectToStorage() {
  try {
    localStorage.setItem('currentProject', JSON.stringify(currentProject));
    localStorage.setItem('lastSaved', new Date().toISOString());
  } catch (error) {
    console.error('Failed to save project:', error);
  }
}

function loadProjectFromStorage() {
  try {
    const saved = localStorage.getItem('currentProject');
    if (saved) {
      currentProject = JSON.parse(saved);
      projectTitle.value = currentProject.title;
      backgroundMusic.value = currentProject.backgroundMusic || 'none';
      voiceSelection.value = currentProject.voice || 'zh-CN-XiaoxiaoNeural';
      renderChapters();
      updateTotalDuration();
    }
  } catch (error) {
    console.error('Failed to load project:', error);
  }
}

function handleSaveProject() {
  saveProjectToStorage();
  showNotification('项目已保存', 'success');
}

// Utilities
function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function updateTotalDuration() {
  const total = currentProject.chapters.reduce((sum, ch) => sum + ch.duration, 0);
  currentProject.totalDuration = total;
  totalDuration.textContent = formatDuration(total);
}

function showLoading(text = '加载中...') {
  const overlay = document.getElementById('loadingOverlay');
  const loadingText = overlay.querySelector('.loading-text');
  loadingText.textContent = text;
  overlay.style.display = 'flex';
}

function updateLoadingText(text) {
  const loadingText = document.querySelector('.loading-text');
  if (loadingText) {
    loadingText.textContent = text;
  }
}

function hideLoading() {
  document.getElementById('loadingOverlay').style.display = 'none';
}

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? 'var(--color-success)' :
                  type === 'error' ? 'var(--color-error)' :
                  'var(--color-info)'};
    color: var(--color-bg-primary);
    padding: 16px 24px;
    border-radius: 8px;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;

  document.body.appendChild(notification);

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + S to save
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    handleSaveProject();
  }

  // Ctrl/Cmd + Enter to parse text
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    handleParseText();
  }

  // Escape to close panels
  if (e.key === 'Escape') {
    document.getElementById('settingsPanel').style.display = 'none';
    document.getElementById('assetsPanel').style.display = 'none';
  }
});