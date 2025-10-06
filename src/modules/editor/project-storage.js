/**
 * 项目数据本地存储模块
 * 管理项目数据的保存、加载和持久化
 */

import { validateProject, generateId } from '../shared/validation.js';

// 存储键名常量
const STORAGE_KEYS = {
  CURRENT_PROJECT: 'currentProject',
  PROJECTS_LIST: 'projectsList',
  LAST_SAVED: 'lastSaved',
  AUTO_SAVE_ENABLED: 'autoSaveEnabled',
  DRAFT_PROJECT: 'draftProject'
};

// 默认项目结构
const DEFAULT_PROJECT = {
  id: '',
  title: '未命名项目',
  chapters: [],
  totalDuration: 0,
  backgroundMusic: 'none',
  voice: 'zh-CN-XiaoxiaoNeural',
  status: 'draft',
  createdAt: null,
  updatedAt: null
};

/**
 * 创建新项目
 * @param {Object} initialData - 初始数据
 * @returns {Object} 新项目对象
 */
export function createProject(initialData = {}) {
  return {
    ...DEFAULT_PROJECT,
    ...initialData,
    id: initialData.id || generateId('project'),
    createdAt: initialData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

/**
 * 保存当前项目
 * @param {Object} project - 项目数据
 * @returns {boolean} 保存是否成功
 */
export function saveProject(project) {
  try {
    // 验证项目数据
    const validation = validateProject(project);
    if (!validation.isValid && validation.errors.length > 0) {
      console.warn('Project validation warnings:', validation.errors);
    }

    // 更新时间戳
    project.updatedAt = new Date().toISOString();

    // 保存到localStorage
    localStorage.setItem(STORAGE_KEYS.CURRENT_PROJECT, JSON.stringify(project));
    localStorage.setItem(STORAGE_KEYS.LAST_SAVED, new Date().toISOString());

    // 更新项目列表
    updateProjectInList(project);

    return true;
  } catch (error) {
    console.error('Failed to save project:', error);
    return false;
  }
}

/**
 * 加载当前项目
 * @returns {Object|null} 项目数据
 */
export function loadProject() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEYS.CURRENT_PROJECT);
    if (!savedData) {
      return null;
    }

    const project = JSON.parse(savedData);

    // 确保项目有必要的字段
    if (!project.id) {
      project.id = generateId('project');
    }

    return project;
  } catch (error) {
    console.error('Failed to load project:', error);
    return null;
  }
}

/**
 * 保存项目草稿（用于自动保存）
 * @param {Object} project
 * @returns {boolean}
 */
export function saveDraft(project) {
  try {
    // 创建轻量级副本，移除音频Base64数据以节省空间
    const lightProject = {
      ...project,
      chapters: project.chapters?.map(ch => ({
        ...ch,
        audioBase64: undefined, // 不保存音频到草稿
        audioSize: ch.audioSize
      }))
    };

    localStorage.setItem(STORAGE_KEYS.DRAFT_PROJECT, JSON.stringify(lightProject));
    return true;
  } catch (error) {
    console.error('Failed to save draft:', error);
    // 如果还是超限，尝试清理旧草稿
    try {
      localStorage.removeItem(STORAGE_KEYS.DRAFT_PROJECT);
      localStorage.setItem(STORAGE_KEYS.DRAFT_PROJECT, JSON.stringify(lightProject));
      return true;
    } catch (e) {
      console.error('Failed to save draft even after cleanup:', e);
      return false;
    }
  }
}

/**
 * 加载项目草稿
 * @returns {Object|null}
 */
export function loadDraft() {
  try {
    const draftData = localStorage.getItem(STORAGE_KEYS.DRAFT_PROJECT);
    return draftData ? JSON.parse(draftData) : null;
  } catch (error) {
    console.error('Failed to load draft:', error);
    return null;
  }
}

/**
 * 清除项目草稿
 */
export function clearDraft() {
  localStorage.removeItem(STORAGE_KEYS.DRAFT_PROJECT);
}

/**
 * 获取项目列表
 * @returns {Array} 项目列表
 */
export function getProjectsList() {
  try {
    const listData = localStorage.getItem(STORAGE_KEYS.PROJECTS_LIST);
    return listData ? JSON.parse(listData) : [];
  } catch (error) {
    console.error('Failed to load projects list:', error);
    return [];
  }
}

/**
 * 更新项目列表中的项目
 * @param {Object} project
 */
function updateProjectInList(project) {
  try {
    const projects = getProjectsList();
    const existingIndex = projects.findIndex(p => p.id === project.id);

    const projectSummary = {
      id: project.id,
      title: project.title,
      status: project.status,
      totalDuration: project.totalDuration,
      chaptersCount: project.chapters ? project.chapters.length : 0,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    };

    if (existingIndex >= 0) {
      projects[existingIndex] = projectSummary;
    } else {
      projects.unshift(projectSummary);
    }

    // 限制列表大小（最多保存20个项目）
    if (projects.length > 20) {
      projects.length = 20;
    }

    localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(projects));
  } catch (error) {
    console.error('Failed to update projects list:', error);
  }
}

/**
 * 删除项目
 * @param {string} projectId
 * @returns {boolean}
 */
export function deleteProject(projectId) {
  try {
    const projects = getProjectsList();
    const filteredProjects = projects.filter(p => p.id !== projectId);
    localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(filteredProjects));

    // 如果删除的是当前项目，清除当前项目数据
    const currentProject = loadProject();
    if (currentProject && currentProject.id === projectId) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_PROJECT);
      localStorage.removeItem(STORAGE_KEYS.LAST_SAVED);
    }

    return true;
  } catch (error) {
    console.error('Failed to delete project:', error);
    return false;
  }
}

/**
 * 加载指定项目
 * @param {string} projectId
 * @returns {Object|null}
 */
export function loadProjectById(projectId) {
  try {
    // 这里简化处理，实际应该从完整存储中加载
    // 当前实现只支持加载当前项目
    const currentProject = loadProject();
    if (currentProject && currentProject.id === projectId) {
      return currentProject;
    }
    return null;
  } catch (error) {
    console.error('Failed to load project by ID:', error);
    return null;
  }
}

/**
 * 导出项目为JSON
 * @param {Object} project
 * @returns {string} JSON字符串
 */
export function exportProjectToJSON(project) {
  return JSON.stringify(project, null, 2);
}

/**
 * 从JSON导入项目
 * @param {string} jsonString
 * @returns {Object|null}
 */
export function importProjectFromJSON(jsonString) {
  try {
    const project = JSON.parse(jsonString);

    // 验证导入的数据
    const validation = validateProject(project);
    if (!validation.isValid) {
      console.error('Invalid project data:', validation.errors);
      return null;
    }

    // 生成新的ID避免冲突
    project.id = generateId('project');
    project.createdAt = new Date().toISOString();
    project.updatedAt = new Date().toISOString();

    return project;
  } catch (error) {
    console.error('Failed to import project:', error);
    return null;
  }
}

/**
 * 获取自动保存状态
 * @returns {boolean}
 */
export function isAutoSaveEnabled() {
  const enabled = localStorage.getItem(STORAGE_KEYS.AUTO_SAVE_ENABLED);
  return enabled !== 'false'; // 默认启用
}

/**
 * 设置自动保存状态
 * @param {boolean} enabled
 */
export function setAutoSaveEnabled(enabled) {
  localStorage.setItem(STORAGE_KEYS.AUTO_SAVE_ENABLED, enabled.toString());
}

/**
 * 获取最后保存时间
 * @returns {string|null}
 */
export function getLastSavedTime() {
  return localStorage.getItem(STORAGE_KEYS.LAST_SAVED);
}

/**
 * 清除所有存储数据（慎用）
 */
export function clearAllStorage() {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}