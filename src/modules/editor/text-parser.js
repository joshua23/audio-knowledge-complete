/**
 * 文本解析功能模块
 * 将用户输入的文本智能解析为视频章节结构
 */

import { sanitizeText, estimateReadingDuration } from '../shared/validation.js';

// 配置常量
const CONFIG = {
  WORDS_PER_MINUTE: 150,      // 中文每分钟朗读字数
  MIN_CHAPTER_DURATION: 30,    // 最短章节时长（秒）
  MAX_CHAPTER_DURATION: 180,   // 最长章节时长（秒）
  MAX_CHAPTERS: 10,            // 最大章节数
  MIN_CONTENT_LENGTH: 50,      // 章节最小内容长度
  HEADING_MAX_LENGTH: 100      // 标题最大长度
};

/**
 * 解析文本为章节结构（模拟AI解析）
 * 注意：当前使用本地算法，因为Claude API未配置
 * @param {string} text - 输入文本
 * @returns {Object} 解析结果 { title, chapters, totalDuration }
 */
export function mockParseText(text) {
  console.log('[mockParseText] 🚀 开始解析文本，长度:', text?.length);

  if (!text || text.trim().length === 0) {
    console.error('[mockParseText] ❌ 文本为空');
    throw new Error('文本内容不能为空');
  }

  // 清理和规范化文本
  console.log('[mockParseText] 🧹 清理文本...');
  const cleanText = sanitizeText(text);

  // 分割段落
  console.log('[mockParseText] ✂️ 分割段落...');
  const paragraphs = cleanText
    .split(/\n\n+/)
    .filter(p => p.trim().length > 0);

  console.log('[mockParseText] 📄 段落数量:', paragraphs.length);

  if (paragraphs.length === 0) {
    console.error('[mockParseText] ❌ 无法解析段落');
    throw new Error('无法解析文本内容');
  }

  // 提取标题和内容
  console.log('[mockParseText] 📰 提取标题...');
  const { title, contentParagraphs } = extractTitleAndContent(paragraphs);
  console.log('[mockParseText] 标题:', title);

  // 解析章节
  console.log('[mockParseText] 📚 解析章节...');
  const chapters = parseChapters(contentParagraphs);
  console.log('[mockParseText] 章节数量:', chapters.length);

  // 添加开场和结尾
  console.log('[mockParseText] 🎬 添加开场和结尾...');
  const finalChapters = addBookendChapters(title, chapters);
  console.log('[mockParseText] 最终章节数量:', finalChapters.length);

  // 计算总时长
  const totalDuration = finalChapters.reduce((sum, ch) => sum + ch.duration, 0);
  console.log('[mockParseText] ⏱️ 总时长:', totalDuration);

  const result = {
    title,
    chapters: finalChapters,
    totalDuration
  };

  console.log('[mockParseText] ✅ 解析完成，返回结果:', result);
  return result;
}

/**
 * 提取标题和内容段落
 * @param {Array} paragraphs
 * @returns {Object} { title, contentParagraphs }
 */
function extractTitleAndContent(paragraphs) {
  let title = '未命名视频';
  let contentStart = 0;

  // 第一段如果较短，可能是标题
  if (paragraphs.length > 0 && paragraphs[0].length < CONFIG.HEADING_MAX_LENGTH) {
    title = paragraphs[0];
    contentStart = 1;
  }

  return {
    title,
    contentParagraphs: paragraphs.slice(contentStart)
  };
}

/**
 * 解析章节内容
 * @param {Array} paragraphs
 * @returns {Array} 章节数组
 */
function parseChapters(paragraphs) {
  const chapters = [];
  let currentChapter = createEmptyChapter();

  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i];

    // 检查是否为章节标题
    if (isChapterHeading(para)) {
      // 保存当前章节（如果有内容）
      if (currentChapter.content.trim()) {
        chapters.push(finalizeChapter(currentChapter));
      }

      // 开始新章节
      currentChapter = createEmptyChapter();
      currentChapter.title = cleanHeading(para);
    } else {
      // 添加到当前章节
      if (!currentChapter.title) {
        // 如果没有标题，使用内容前几个字作为标题
        currentChapter.title = generateTitleFromContent(para);
      }

      currentChapter.content += para + '\n\n';
      currentChapter.narration += para + ' ';

      // 检查是否需要分割章节（内容太长）
      const currentDuration = estimateReadingDuration(
        currentChapter.narration,
        CONFIG.WORDS_PER_MINUTE
      );

      if (currentDuration >= CONFIG.MAX_CHAPTER_DURATION &&
          chapters.length < CONFIG.MAX_CHAPTERS - 2) {
        chapters.push(finalizeChapter(currentChapter));
        currentChapter = createEmptyChapter();
      }
    }
  }

  // 添加最后一个章节
  if (currentChapter.content.trim()) {
    chapters.push(finalizeChapter(currentChapter));
  }

  // 如果没有解析出章节，将所有内容作为一个章节
  if (chapters.length === 0 && paragraphs.length > 0) {
    const allContent = paragraphs.join('\n\n');
    chapters.push({
      title: '主要内容',
      content: allContent,
      narration: allContent,
      duration: Math.min(
        CONFIG.MAX_CHAPTER_DURATION,
        estimateReadingDuration(allContent, CONFIG.WORDS_PER_MINUTE)
      )
    });
  }

  return chapters;
}

/**
 * 检查段落是否为章节标题
 * @param {string} paragraph
 * @returns {boolean}
 */
function isChapterHeading(paragraph) {
  // 长度检查
  if (paragraph.length > CONFIG.HEADING_MAX_LENGTH) {
    return false;
  }

  // 检查中文章节标识
  const chinesePatterns = [
    /^第[一二三四五六七八九十\d]+[章节部分]/,
    /^[一二三四五六七八九十\d]+[、\.\s]/,
    /[：:]$/
  ];

  // 检查英文章节标识
  const englishPatterns = [
    /^Chapter\s+\d+/i,
    /^Part\s+\d+/i,
    /^Section\s+\d+/i,
    /^\d+\./
  ];

  const allPatterns = [...chinesePatterns, ...englishPatterns];
  return allPatterns.some(pattern => pattern.test(paragraph));
}

/**
 * 清理标题文本
 * @param {string} heading
 * @returns {string}
 */
function cleanHeading(heading) {
  return heading
    .replace(/^第[一二三四五六七八九十\d]+[章节部分][:：\s]*/g, '')
    .replace(/^[一二三四五六七八九十\d]+[、\.\s]*/g, '')
    .replace(/^(Chapter|Part|Section)\s+\d+[:：\s]*/gi, '')
    .replace(/^\d+\.\s*/g, '')
    .replace(/[:：]$/g, '')
    .trim();
}

/**
 * 从内容生成标题
 * @param {string|object} content
 * @returns {string}
 */
function generateTitleFromContent(content) {
  // 兼容新旧数据格式
  let textContent = '';
  if (typeof content === 'string') {
    textContent = content;
  } else if (typeof content === 'object' && content !== null) {
    textContent = content.mainTitle || '';
  }

  const words = textContent.split(/[\s，。！？]/);
  const titleWords = words.slice(0, 5).join(' ');

  if (titleWords.length > 30) {
    return titleWords.substring(0, 27) + '...';
  }

  return titleWords + (words.length > 5 ? '...' : '');
}

/**
 * 创建空章节对象
 * @returns {Object}
 */
function createEmptyChapter() {
  return {
    title: '',
    content: '',
    narration: '',
    duration: 0
  };
}

/**
 * 完成章节数据
 * @param {Object} chapter
 * @returns {Object}
 */
function finalizeChapter(chapter) {
  const duration = estimateReadingDuration(
    chapter.narration,
    CONFIG.WORDS_PER_MINUTE
  );

  return {
    title: chapter.title || '章节',
    content: chapter.content.trim(),
    narration: chapter.narration.trim(),
    duration: Math.max(
      CONFIG.MIN_CHAPTER_DURATION,
      Math.min(CONFIG.MAX_CHAPTER_DURATION, duration)
    )
  };
}

/**
 * 添加开场和结尾章节
 * @param {string} title
 * @param {Array} chapters
 * @returns {Array}
 */
function addBookendChapters(title, chapters) {
  const finalChapters = [];

  // 添加开场
  finalChapters.push({
    title: '开场',
    content: title,
    narration: `欢迎观看关于${title}的介绍视频`,
    duration: 10
  });

  // 添加主要章节
  finalChapters.push(...chapters);

  // 添加结尾
  finalChapters.push({
    title: '结尾',
    content: '感谢观看',
    narration: '感谢您观看本视频，希望对您有所帮助。',
    duration: 10
  });

  return finalChapters;
}

/**
 * 使用真实AI服务解析文本（预留接口）
 * @param {string} text
 * @param {Object} config - AI服务配置
 * @returns {Promise<Object>}
 */
export async function parseTextWithAI(text, config = {}) {
  // 检查API配置
  if (!config.apiKey || !config.apiEndpoint) {
    console.warn('AI API未配置，使用本地解析');
    return mockParseText(text);
  }

  try {
    // TODO: 实现真实的AI API调用
    // const response = await fetch(config.apiEndpoint, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${config.apiKey}`,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({ text, ...config.params })
    // });

    // 暂时返回模拟结果
    return mockParseText(text);
  } catch (error) {
    console.error('AI解析失败，使用本地算法:', error);
    return mockParseText(text);
  }
}

/**
 * 优化章节结构
 * @param {Array} chapters
 * @returns {Array}
 */
export function optimizeChapters(chapters) {
  if (!chapters || chapters.length === 0) {
    return [];
  }

  // 合并过短的章节
  const optimized = [];
  let buffer = null;

  for (const chapter of chapters) {
    if (chapter.duration < CONFIG.MIN_CHAPTER_DURATION && buffer) {
      // 合并到缓冲区
      buffer.content += '\n\n' + chapter.content;
      buffer.narration += ' ' + chapter.narration;
      buffer.duration += chapter.duration;
    } else if (chapter.duration < CONFIG.MIN_CHAPTER_DURATION) {
      // 开始缓冲
      buffer = { ...chapter };
    } else {
      // 正常章节
      if (buffer) {
        optimized.push(buffer);
        buffer = null;
      }
      optimized.push(chapter);
    }
  }

  // 添加剩余的缓冲区
  if (buffer) {
    optimized.push(buffer);
  }

  return optimized;
}