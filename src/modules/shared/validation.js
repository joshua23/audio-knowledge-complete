/**
 * 数据验证工具
 * 提供通用的数据验证功能
 */

/**
 * 验证文本是否为空
 * @param {string|object} text - 可以是字符串或对象
 * @returns {boolean}
 */
export function isEmptyText(text) {
  if (!text) return true;

  // 如果是字符串，检查trim后的长度
  if (typeof text === 'string') {
    return text.trim().length === 0;
  }

  // 如果是对象，认为非空（新的content结构）
  if (typeof text === 'object') {
    return false;
  }

  return true;
}

/**
 * 验证文本长度
 * @param {string} text
 * @param {number} minLength
 * @param {number} maxLength
 * @returns {boolean}
 */
export function validateTextLength(text, minLength = 0, maxLength = Infinity) {
  const length = text ? text.length : 0;
  return length >= minLength && length <= maxLength;
}

/**
 * 验证章节数据
 * @param {Object} chapter
 * @returns {Object} 验证结果 { isValid, errors }
 */
export function validateChapter(chapter) {
  const errors = [];

  if (!chapter) {
    errors.push('章节数据不能为空');
    return { isValid: false, errors };
  }

  if (isEmptyText(chapter.title)) {
    errors.push('章节标题不能为空');
  }

  if (isEmptyText(chapter.content)) {
    errors.push('章节内容不能为空');
  }

  if (!chapter.duration || chapter.duration <= 0) {
    errors.push('章节时长必须大于0');
  }

  if (chapter.duration > 600) { // 最长10分钟
    errors.push('单个章节时长不能超过10分钟');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * 验证项目数据
 * @param {Object} project
 * @returns {Object} 验证结果 { isValid, errors }
 */
export function validateProject(project) {
  const errors = [];

  if (!project) {
    errors.push('项目数据不能为空');
    return { isValid: false, errors };
  }

  if (isEmptyText(project.title)) {
    errors.push('项目标题不能为空');
  }

  if (!project.chapters || project.chapters.length === 0) {
    errors.push('项目至少需要一个章节');
  }

  // 验证每个章节
  if (project.chapters) {
    project.chapters.forEach((chapter, index) => {
      const chapterValidation = validateChapter(chapter);
      if (!chapterValidation.isValid) {
        chapterValidation.errors.forEach(error => {
          errors.push(`章节 ${index + 1}: ${error}`);
        });
      }
    });
  }

  // 验证总时长
  const totalDuration = project.chapters
    ? project.chapters.reduce((sum, ch) => sum + (ch.duration || 0), 0)
    : 0;

  if (totalDuration > 3600) { // 最长60分钟
    errors.push('视频总时长不能超过60分钟');
  }

  return {
    isValid: errors.length === 0,
    errors,
    totalDuration
  };
}

/**
 * 验证导出设置
 * @param {Object} settings
 * @returns {Object} 验证结果
 */
export function validateExportSettings(settings) {
  const errors = [];
  const validResolutions = ['720p', '1080p', '4k'];
  const validFormats = ['mp4', 'webm'];
  const validQualities = ['low', 'medium', 'high'];

  if (!settings) {
    errors.push('导出设置不能为空');
    return { isValid: false, errors };
  }

  if (!validResolutions.includes(settings.resolution)) {
    errors.push('无效的分辨率设置');
  }

  if (!validFormats.includes(settings.format)) {
    errors.push('无效的视频格式');
  }

  if (!validQualities.includes(settings.quality)) {
    errors.push('无效的质量设置');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * 清理和规范化文本
 * @param {string} text
 * @returns {string}
 */
export function sanitizeText(text) {
  if (!text) return '';

  // 移除多余的空白字符
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');
}

/**
 * 生成唯一ID
 * @param {string} prefix
 * @returns {string}
 */
export function generateId(prefix = 'id') {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * 格式化时长显示
 * @param {number} seconds
 * @returns {string}
 */
export function formatDuration(seconds) {
  if (!seconds || seconds < 0) return '0:00';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * 解析时长字符串
 * @param {string} durationStr - 格式如 "1:30" 或 "1:30:45"
 * @returns {number} 秒数
 */
export function parseDuration(durationStr) {
  if (!durationStr) return 0;

  const parts = durationStr.split(':').map(p => parseInt(p) || 0);

  if (parts.length === 1) {
    return parts[0]; // 只有秒
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1]; // 分:秒
  } else if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2]; // 时:分:秒
  }

  return 0;
}

/**
 * 估算文本的朗读时长
 * @param {string} text
 * @param {number} wordsPerMinute - 每分钟字数（中文）
 * @returns {number} 预计秒数
 */
export function estimateReadingDuration(text, wordsPerMinute = 150) {
  if (!text) return 0;

  // 对于中文，直接计算字符数
  const charCount = text.replace(/\s+/g, '').length;
  const minutes = charCount / wordsPerMinute;

  return Math.ceil(minutes * 60);
}

/**
 * 验证文件大小
 * @param {number} sizeInBytes
 * @param {number} maxSizeInMB
 * @returns {boolean}
 */
export function validateFileSize(sizeInBytes, maxSizeInMB = 100) {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return sizeInBytes <= maxSizeInBytes;
}

/**
 * 格式化文件大小
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}