// Preview page JavaScript
// Note: DynamicVideoComposer will be integrated later
// import { DynamicVideoComposer } from '../utils/videoComposer.js';

// Global state
let currentProject = null;
let videoPlayer = null;
let isPlaying = false;
let currentTime = 0;
let duration = 0;

// DOM Elements (will be initialized after DOM loads)
let projectName, videoDuration, chapterCount, estimatedSize, estimatedTime;
let chapterTimeline, playPauseBtn, playIcon, pauseIcon;
let timelineSeek, timelineProgress, currentTimeDisplay, totalTimeDisplay;
let exportBtn, startExportBtn, backToEditorBtn, loadingOverlay, exportModal;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Get DOM elements
  projectName = document.getElementById('projectName');
  videoDuration = document.getElementById('videoDuration');
  chapterCount = document.getElementById('chapterCount');
  estimatedSize = document.getElementById('estimatedSize');
  estimatedTime = document.getElementById('estimatedTime');
  chapterTimeline = document.getElementById('chapterTimeline');
  playPauseBtn = document.getElementById('playPause');
  playIcon = document.getElementById('playIcon');
  pauseIcon = document.getElementById('pauseIcon');
  timelineSeek = document.getElementById('timelineSeek');
  timelineProgress = document.getElementById('timelineProgress');
  currentTimeDisplay = document.getElementById('currentTime');
  totalTimeDisplay = document.getElementById('totalTime');
  exportBtn = document.getElementById('exportVideo');
  startExportBtn = document.getElementById('startExport');
  backToEditorBtn = document.getElementById('backToEditor');
  loadingOverlay = document.getElementById('loadingOverlay');
  exportModal = document.getElementById('exportModal');

  // Initialize functionality
  loadProjectData();
  initializeEventListeners();
  initializeVideoPlayer();
});

// Load project data
function loadProjectData() {
  // Get project ID from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('project');

  if (!projectId) {
    showError('项目未找到');
    return;
  }

  // Load from localStorage
  const savedProject = localStorage.getItem('currentProject');
  if (savedProject) {
    currentProject = JSON.parse(savedProject);
    displayProjectInfo();
    renderChapterTimeline();
    updateVideoInfo();
  } else {
    showError('项目数据未找到，请返回编辑器');
  }
}

// Display project information
function displayProjectInfo() {
  if (!currentProject) return;

  projectName.textContent = currentProject.title || '未命名项目';
  duration = currentProject.totalDuration || 0;

  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  videoDuration.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  chapterCount.textContent = currentProject.chapters ? currentProject.chapters.length : 0;

  // Estimate file size (rough calculation: 10MB per minute at 1080p)
  const sizeInMB = Math.round((duration / 60) * 10);
  estimatedSize.textContent = `${sizeInMB} MB`;

  // Estimate render time (roughly 2x real-time for browser rendering)
  const renderMinutes = Math.ceil((duration / 60) * 2);
  estimatedTime.textContent = `${renderMinutes} 分钟`;

  totalTimeDisplay.textContent = formatTime(duration);
}

// Render chapter timeline
function renderChapterTimeline() {
  if (!currentProject || !currentProject.chapters) return;

  let currentStartTime = 0;
  chapterTimeline.innerHTML = currentProject.chapters.map((chapter, index) => {
    const chapterStart = currentStartTime;
    currentStartTime += chapter.duration;

    return `
      <div class="chapter-marker" data-chapter-id="${chapter.id}" data-start-time="${chapterStart}">
        <span class="chapter-marker-number">第${index + 1}章</span>
        <span class="chapter-marker-title">${chapter.title}</span>
        <span class="chapter-marker-time">${formatTime(chapterStart)}</span>
      </div>
    `;
  }).join('');

  // Add click handlers
  document.querySelectorAll('.chapter-marker').forEach(marker => {
    marker.addEventListener('click', () => {
      const startTime = parseFloat(marker.dataset.startTime);
      seekTo(startTime);
    });
  });
}

// Initialize video player (simulated for demo)
function initializeVideoPlayer() {
  // In a real implementation, this would initialize Remotion Player
  // For demo, we'll simulate video playback

  showLoading('正在加载视频预览...');

  setTimeout(() => {
    hideLoading();
    initializeSimulatedPlayer();
  }, 2000);
}

function initializeSimulatedPlayer() {
  // Remove placeholder
  const placeholder = document.querySelector('.player-placeholder');
  if (placeholder) {
    placeholder.style.display = 'none';
  }

  // Create canvas for video simulation
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.objectFit = 'contain';

  const playerContainer = document.getElementById('remotionPlayer');
  playerContainer.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  // Simulate video rendering
  videoPlayer = {
    canvas: canvas,
    ctx: ctx,
    play: () => startPlayback(),
    pause: () => pausePlayback(),
    seek: (time) => seekTo(time),
    getCurrentTime: () => currentTime,
    getDuration: () => duration
  };

  // Draw initial frame
  drawFrame(ctx, 0);
}

function drawFrame(ctx, time) {
  // Clear canvas
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 1920, 1080);

  // Draw current chapter info
  const chapter = getCurrentChapter(time);
  if (chapter) {
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 1920, 1080);
    gradient.addColorStop(0, '#0a0a0b');
    gradient.addColorStop(1, '#1a1a1b');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1920, 1080);

    // Chapter title
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 80px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(chapter.title, 960, 400);

    // Chapter content (simplified)
    ctx.fillStyle = '#ffffff';
    ctx.font = '40px Inter';
    const lines = chapter.content.split('\n').slice(0, 3);
    lines.forEach((line, index) => {
      ctx.fillText(line.substring(0, 50) + '...', 960, 500 + index * 60);
    });

    // Time indicator
    ctx.fillStyle = '#00ff88';
    ctx.font = '30px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(formatTime(time), 1850, 1030);
  }
}

function getCurrentChapter(time) {
  if (!currentProject || !currentProject.chapters) return null;

  let accumulatedTime = 0;
  for (const chapter of currentProject.chapters) {
    if (time >= accumulatedTime && time < accumulatedTime + chapter.duration) {
      return chapter;
    }
    accumulatedTime += chapter.duration;
  }

  return null;
}

// Playback controls
let playbackInterval = null;

function startPlayback() {
  if (isPlaying) return;

  isPlaying = true;
  playIcon.style.display = 'none';
  pauseIcon.style.display = 'block';

  playbackInterval = setInterval(() => {
    currentTime += 0.1; // Update every 100ms

    if (currentTime >= duration) {
      currentTime = duration;
      pausePlayback();
    }

    updatePlaybackUI();
  }, 100);
}

function pausePlayback() {
  if (!isPlaying) return;

  isPlaying = false;
  playIcon.style.display = 'block';
  pauseIcon.style.display = 'none';

  if (playbackInterval) {
    clearInterval(playbackInterval);
    playbackInterval = null;
  }
}

function seekTo(time) {
  currentTime = Math.max(0, Math.min(time, duration));
  updatePlaybackUI();

  if (videoPlayer && videoPlayer.ctx) {
    drawFrame(videoPlayer.ctx, currentTime);
  }
}

function updatePlaybackUI() {
  // Update time display
  currentTimeDisplay.textContent = formatTime(currentTime);

  // Update timeline
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  timelineProgress.style.width = `${progress}%`;
  timelineSeek.value = progress;

  // Update active chapter
  updateActiveChapter();

  // Redraw frame
  if (videoPlayer && videoPlayer.ctx) {
    drawFrame(videoPlayer.ctx, currentTime);
  }
}

function updateActiveChapter() {
  const chapter = getCurrentChapter(currentTime);

  document.querySelectorAll('.chapter-marker').forEach(marker => {
    marker.classList.remove('active');
  });

  if (chapter) {
    const activeMarker = document.querySelector(`[data-chapter-id="${chapter.id}"]`);
    if (activeMarker) {
      activeMarker.classList.add('active');
    }
  }
}

// Event listeners
function initializeEventListeners() {
  // Playback controls
  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      if (isPlaying) {
        pausePlayback();
      } else {
        startPlayback();
      }
    });
  }

  // Timeline seek
  if (timelineSeek) {
    timelineSeek.addEventListener('input', (e) => {
      const seekPercent = parseFloat(e.target.value);
      const seekTime = (seekPercent / 100) * duration;
      seekTo(seekTime);
    });
  }

  // Export buttons
  if (exportBtn) exportBtn.addEventListener('click', showExportModal);
  if (startExportBtn) startExportBtn.addEventListener('click', startExport);

  // Back to editor - CRITICAL BUTTON
  if (backToEditorBtn) {
    backToEditorBtn.addEventListener('click', () => {
      console.log('Back to editor clicked');
      window.location.href = 'editor.html';
    });
    console.log('Back to editor button initialized');
  } else {
    console.error('backToEditorBtn not found!');
  }

  // Export modal
  const cancelExportBtn = document.getElementById('cancelExport');
  if (cancelExportBtn) {
    cancelExportBtn.addEventListener('click', hideExportModal);
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (isPlaying) {
        pausePlayback();
      } else {
        startPlayback();
      }
    }

    if (e.code === 'ArrowLeft') {
      seekTo(currentTime - 5);
    }

    if (e.code === 'ArrowRight') {
      seekTo(currentTime + 5);
    }
  });

  // Fullscreen
  const fullscreenBtn = document.getElementById('fullscreen');
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      const playerContainer = document.getElementById('remotionPlayer');
      if (playerContainer && playerContainer.requestFullscreen) {
        playerContainer.requestFullscreen();
      }
    });
  }

  // Mute toggle (placeholder)
  const muteToggleBtn = document.getElementById('muteToggle');
  if (muteToggleBtn) {
    muteToggleBtn.addEventListener('click', () => {
      showNotification('音频控制功能开发中', 'info');
    });
  }

  // Export settings change
  const exportResolution = document.getElementById('exportResolution');
  const exportQuality = document.getElementById('exportQuality');
  if (exportResolution) exportResolution.addEventListener('change', updateVideoInfo);
  if (exportQuality) exportQuality.addEventListener('change', updateVideoInfo);
}

// Export functionality
function showExportModal() {
  exportModal.style.display = 'flex';
}

function hideExportModal() {
  exportModal.style.display = 'none';
}

async function startExport() {
  const resolution = document.getElementById('exportResolution').value;
  const format = document.getElementById('exportFormat').value;
  const quality = document.getElementById('exportQuality').value;
  const includeSubtitles = document.getElementById('includeSubtitles').checked;

  // Update UI
  document.getElementById('exportStatus').textContent = '正在准备导出...';
  document.getElementById('exportMessage').textContent = '正在初始化渲染引擎...';
  document.getElementById('cancelExport').disabled = false;
  document.getElementById('downloadVideo').style.display = 'none';

  // Simulate export progress
  let progress = 0;
  const exportInterval = setInterval(() => {
    progress += Math.random() * 5;

    if (progress >= 100) {
      progress = 100;
      clearInterval(exportInterval);
      onExportComplete();
    }

    updateExportProgress(progress);
  }, 1000);
}

function updateExportProgress(progress) {
  document.getElementById('exportProgressBar').style.width = `${progress}%`;
  document.getElementById('exportPercent').textContent = `${Math.round(progress)}%`;

  // Update status message
  if (progress < 20) {
    document.getElementById('exportMessage').textContent = '正在准备视频资源...';
  } else if (progress < 40) {
    document.getElementById('exportMessage').textContent = '正在渲染视频帧...';
  } else if (progress < 60) {
    document.getElementById('exportMessage').textContent = '正在处理音频轨道...';
  } else if (progress < 80) {
    document.getElementById('exportMessage').textContent = '正在合成视频...';
  } else {
    document.getElementById('exportMessage').textContent = '正在完成导出...';
  }

  // Update time estimate
  const remaining = Math.ceil((100 - progress) / 10);
  document.getElementById('exportTime').textContent = `预计剩余时间: ${remaining} 分钟`;
}

function onExportComplete() {
  document.getElementById('exportStatus').textContent = '导出完成！';
  document.getElementById('exportMessage').textContent = '视频已成功导出';
  document.getElementById('exportTime').textContent = '';
  document.getElementById('cancelExport').disabled = true;
  document.getElementById('downloadVideo').style.display = 'block';

  // Simulate download
  document.getElementById('downloadVideo').addEventListener('click', () => {
    showNotification('视频下载已开始', 'success');
    hideExportModal();
  });
}

// Update video info based on settings
function updateVideoInfo() {
  const resolution = document.getElementById('exportResolution').value;
  const quality = document.getElementById('exportQuality').value;

  // Update estimated size based on resolution and quality
  let sizeMultiplier = 1;
  if (resolution === '720p') sizeMultiplier = 0.5;
  if (resolution === '4k') sizeMultiplier = 4;

  if (quality === 'low') sizeMultiplier *= 0.5;
  if (quality === 'high') sizeMultiplier *= 1.5;

  const baseSize = (duration / 60) * 10; // 10MB per minute at 1080p medium
  const estimatedSizeMB = Math.round(baseSize * sizeMultiplier);
  estimatedSize.textContent = `${estimatedSizeMB} MB`;

  // Update estimated render time
  let timeMultiplier = 1;
  if (quality === 'low') timeMultiplier = 0.5;
  if (quality === 'high') timeMultiplier = 2;

  const baseTime = (duration / 60) * 2; // 2x real-time
  const estimatedMinutes = Math.ceil(baseTime * timeMultiplier);
  estimatedTime.textContent = `${estimatedMinutes} 分钟`;
}

// Utility functions
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showLoading(text = '加载中...') {
  const loadingText = loadingOverlay.querySelector('.loading-text');
  loadingText.textContent = text;
  loadingOverlay.style.display = 'flex';
}

function hideLoading() {
  loadingOverlay.style.display = 'none';
}

function showError(message) {
  alert(message);
  window.location.href = 'editor.html';
}

function showNotification(message, type = 'info') {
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

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}