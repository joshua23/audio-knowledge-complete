/**
 * 预览数据加载模块
 * 从localStorage加载项目数据用于预览
 */

import { validateProject } from '../shared/validation.js';

/**
 * 从localStorage加载项目数据
 * @param {string} projectId - 项目ID（可选）
 * @returns {Object|null} 项目数据
 */
export function loadProjectForPreview(projectId = null) {
  try {
    const savedData = localStorage.getItem('currentProject');
    if (!savedData) {
      console.error('No project data found in localStorage');
      return null;
    }

    const project = JSON.parse(savedData);

    // 如果提供了项目ID，验证是否匹配
    if (projectId && project.id !== projectId) {
      console.warn(`Project ID mismatch. Expected: ${projectId}, Got: ${project.id}`);
      // 在实际应用中，这里应该从项目列表中查找特定项目
    }

    // 验证项目数据完整性
    const validation = validateProject(project);
    if (!validation.isValid) {
      console.warn('Project validation warnings:', validation.errors);
    }

    return project;
  } catch (error) {
    console.error('Failed to load project for preview:', error);
    return null;
  }
}

/**
 * 获取导出设置
 * @returns {Object} 导出设置
 */
export function getExportSettings() {
  try {
    const settings = localStorage.getItem('exportSettings');
    if (settings) {
      return JSON.parse(settings);
    }
  } catch (error) {
    console.error('Failed to load export settings:', error);
  }

  // 返回默认设置
  return {
    resolution: '1080p',
    format: 'mp4',
    quality: 'medium',
    includeSubtitles: true,
    includeWatermark: false
  };
}

/**
 * 保存导出设置
 * @param {Object} settings
 */
export function saveExportSettings(settings) {
  try {
    localStorage.setItem('exportSettings', JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Failed to save export settings:', error);
    return false;
  }
}

/**
 * 获取渲染历史记录
 * @returns {Array} 渲染历史
 */
export function getRenderHistory() {
  try {
    const history = localStorage.getItem('renderHistory');
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Failed to load render history:', error);
    return [];
  }
}

/**
 * 添加渲染记录
 * @param {Object} renderRecord
 */
export function addRenderRecord(renderRecord) {
  try {
    const history = getRenderHistory();

    // 添加时间戳
    renderRecord.timestamp = new Date().toISOString();

    // 添加到历史记录开头
    history.unshift(renderRecord);

    // 限制历史记录数量（最多保留10条）
    if (history.length > 10) {
      history.length = 10;
    }

    localStorage.setItem('renderHistory', JSON.stringify(history));
    return true;
  } catch (error) {
    console.error('Failed to save render record:', error);
    return false;
  }
}

/**
 * 获取预览模式
 * @param {URLSearchParams} urlParams - URL参数
 * @returns {string} 预览模式 ('preview' | 'export' | 'share')
 */
export function getPreviewMode(urlParams) {
  const mode = urlParams.get('mode');
  const validModes = ['preview', 'export', 'share'];

  return validModes.includes(mode) ? mode : 'preview';
}

/**
 * 获取项目分享链接
 * @param {string} projectId
 * @returns {string} 分享链接
 */
export function getShareLink(projectId) {
  const baseUrl = window.location.origin;
  const path = window.location.pathname.replace('preview.html', '');
  return `${baseUrl}${path}preview.html?project=${projectId}&mode=share`;
}

/**
 * 估算文件大小
 * @param {number} duration - 视频时长（秒）
 * @param {string} resolution - 分辨率
 * @param {string} quality - 质量
 * @returns {number} 估算的文件大小（MB）
 */
export function estimateFileSize(duration, resolution, quality) {
  // 基础大小：1080p中等质量下每分钟10MB
  const baseSize = (duration / 60) * 10;

  // 分辨率系数
  const resolutionMultipliers = {
    '720p': 0.5,
    '1080p': 1,
    '4k': 4
  };

  // 质量系数
  const qualityMultipliers = {
    'low': 0.5,
    'medium': 1,
    'high': 1.5
  };

  const resMultiplier = resolutionMultipliers[resolution] || 1;
  const qualMultiplier = qualityMultipliers[quality] || 1;

  return Math.round(baseSize * resMultiplier * qualMultiplier);
}

/**
 * 估算渲染时间
 * @param {number} duration - 视频时长（秒）
 * @param {string} quality - 质量
 * @returns {number} 估算的渲染时间（分钟）
 */
export function estimateRenderTime(duration, quality) {
  // 基础时间：实时渲染的2倍
  const baseTime = (duration / 60) * 2;

  // 质量系数
  const qualityMultipliers = {
    'low': 0.5,
    'medium': 1,
    'high': 2
  };

  const qualMultiplier = qualityMultipliers[quality] || 1;

  return Math.ceil(baseTime * qualMultiplier);
}

/**
 * 保存预览状态
 * @param {Object} state - 播放器状态
 */
export function savePreviewState(state) {
  try {
    sessionStorage.setItem('previewState', JSON.stringify({
      currentTime: state.currentTime || 0,
      isPlaying: state.isPlaying || false,
      volume: state.volume || 1,
      currentChapter: state.currentChapter || null,
      timestamp: Date.now()
    }));
  } catch (error) {
    console.error('Failed to save preview state:', error);
  }
}

/**
 * 恢复预览状态
 * @returns {Object|null} 预览状态
 */
export function restorePreviewState() {
  try {
    const state = sessionStorage.getItem('previewState');
    if (!state) return null;

    const parsedState = JSON.parse(state);

    // 检查状态是否过期（超过1小时）
    const elapsed = Date.now() - parsedState.timestamp;
    if (elapsed > 3600000) {
      sessionStorage.removeItem('previewState');
      return null;
    }

    return parsedState;
  } catch (error) {
    console.error('Failed to restore preview state:', error);
    return null;
  }
}

/**
 * 清除预览状态
 */
export function clearPreviewState() {
  sessionStorage.removeItem('previewState');
}