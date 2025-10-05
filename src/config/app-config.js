/**
 * 应用全局配置文件
 * 集中管理所有可配置参数，方便为不同内容定制
 */

export const APP_CONFIG = {
  // ========== AI 解析配置 ==========
  ai: {
    // Gemini API
    gemini: {
      model: 'gemini-2.5-flash',
      temperature: 0.5,
      maxOutputTokens: 8192,
      // 提示词模板（可根据不同视频类型定制）
      promptTemplate: `你是一个专业的视频脚本编辑助手。请分析以下文本内容，将其转换为适合视频呈现的结构化章节。

要求：
1. 识别文本的主要主题和关键内容
2. 将内容划分为合理的章节（建议3-8个章节）
3. 为每个章节提取标题、内容和旁白文本
4. 估算每个章节的时长（基于旁白字数，中文约150字/分钟）
5. 提供视觉呈现建议（布局类型、关键元素）

文本内容：
{text}

请以JSON格式返回，格式如下：
{
  "title": "视频标题",
  "chapters": [
    {
      "id": "章节唯一标识",
      "title": "章节标题",
      "content": {
        "mainTitle": "主标题",
        "subtitle": "副标题（可选）",
        "keyPoints": ["要点1", "要点2", ...],
        "details": "详细说明文本"
      },
      "narration": "完整的旁白文本",
      "duration": 60,
      "layoutType": "title-content|split-view|list|comparison|process",
      "visualElements": {
        "icons": ["图标类型1", "图标类型2"],
        "colors": ["主色", "强调色"],
        "emphasis": ["强调内容1", "强调内容2"]
      }
    }
  ]
}

确保：
- 每个章节时长在30-180秒之间
- 旁白文本流畅自然，适合语音朗读
- 视觉建议具体可执行
- 布局类型从以下选择：title-content（标题内容）、split-view（分屏）、list（列表）、comparison（对比）、process（流程）`
    }
  },

  // ========== 音频配置 ==========
  audio: {
    // Azure TTS
    azure: {
      defaultRegion: 'eastus',
      defaultVoice: 'zh-CN-XiaoxiaoNeural',
      outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
      prosody: {
        rate: '0%',    // 语速调整：-50% 到 +100%
        pitch: '0%'    // 音调调整：-50% 到 +50%
      },
      batchDelay: 500  // 批量生成时的延迟（毫秒）
    },

    // 中文朗读速度
    wordsPerMinute: 150
  },

  // ========== 视频播放器配置 ==========
  player: {
    // Canvas 尺寸
    canvas: {
      width: 1920,
      height: 1080
    },

    // 帧率
    fps: 60,

    // 播放速度范围
    playbackSpeed: {
      min: 0.25,
      max: 2.0,
      default: 1.0
    },

    // 快进/快退默认秒数
    seekStep: 5,

    // 视觉样式
    visual: {
      background: {
        gradient: {
          start: '#0a0a0b',
          end: '#1a1a1b'
        }
      },
      title: {
        color: '#00ff88',
        font: 'bold 80px Inter, sans-serif',
        shadow: {
          color: 'rgba(0, 255, 136, 0.5)',
          blur: 20
        }
      },
      content: {
        color: '#ffffff',
        font: '40px Inter, sans-serif',
        maxLines: 3,
        maxCharsPerLine: 50
      },
      progressBar: {
        width: 1720,
        height: 6,
        x: 100,
        y: 1050,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        fillColor: '#00ff88'
      }
    }
  },

  // ========== 字幕配置 ==========
  subtitle: {
    // 默认样式
    style: {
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
      zIndex: '100',
      lineHeight: '1.5',
      textShadow: '1px 1px 3px rgba(0, 0, 0, 0.8), 0 0 8px rgba(0, 0, 0, 0.5)',
      whiteSpace: 'nowrap'
    },

    // 字幕分句配置
    segmentation: {
      // 句子分隔符（正则表达式字符串）
      sentenceDelimiters: '[。！？；…\\n]+',
      // 逗号分隔符（用于长句拆分）
      commaDelimiters: '[，,、]',
      // 单句最大长度（字符数）
      maxLength: 40
    },

    // 字幕时间同步配置
    timing: {
      // 字幕延迟时间（秒）
      // 正数 = 延后显示（字幕晚于音频）
      // 负数 = 提前显示（字幕早于音频）
      // 用于修复字幕与音频不同步的问题
      delay: 0
    },

    // 预设大小选项
    sizePresets: {
      small: '18px',
      medium: '24px',
      large: '32px'
    },

    // 预设位置选项
    positionPresets: {
      top: { top: '80px', bottom: 'auto' },
      center: { top: '50%', bottom: 'auto', transform: 'translate(-50%, -50%)' },
      bottom: { top: 'auto', bottom: '80px' }
    }
  },

  // ========== 项目存储配置 ==========
  storage: {
    // 默认项目设置
    defaultProject: {
      title: '未命名项目',
      backgroundMusic: 'none',
      voice: 'zh-CN-XiaoxiaoNeural',
      status: 'draft'
    },

    // 项目列表限制
    maxProjectsInList: 20,

    // 自动保存配置
    autoSave: {
      enabled: true,
      intervalMs: 30000,      // 30秒
      debounceMs: 3000        // 3秒防抖
    }
  },

  // ========== 文本解析配置（旧版本，保留兼容）==========
  textParser: {
    wordsPerMinute: 150,
    minChapterDuration: 30,
    maxChapterDuration: 180,
    maxChapters: 10,
    minContentLength: 50,
    headingMaxLength: 100,

    // 开场/结尾配置
    bookend: {
      opening: {
        title: '开场',
        narrationTemplate: '欢迎观看关于{title}的介绍视频',
        duration: 10
      },
      ending: {
        title: '结尾',
        content: '感谢观看',
        narration: '感谢您观看本视频，希望对您有所帮助。',
        duration: 10
      }
    },

    // 标题生成配置
    titleGeneration: {
      maxWords: 5,
      maxLength: 30
    }
  },

  // ========== 导出设置配置 ==========
  export: {
    // 分辨率选项
    resolutions: {
      '1080p': { width: 1920, height: 1080, label: '1080p (Full HD)' },
      '720p': { width: 1280, height: 720, label: '720p (HD)' },
      '4k': { width: 3840, height: 2160, label: '4K (Ultra HD)' }
    },

    // 质量选项
    qualities: ['low', 'medium', 'high'],

    // 文件大小估算（MB/分钟）
    fileSizeEstimate: {
      '1080p': { low: 20, medium: 40, high: 80 },
      '720p': { low: 10, medium: 20, high: 40 },
      '4k': { low: 80, medium: 160, high: 320 }
    },

    // 渲染时间估算（秒/分钟视频）
    renderTimeEstimate: {
      low: 30,
      medium: 60,
      high: 120
    }
  },

  // ========== UI通用配置 ==========
  ui: {
    // 动画时长
    animation: {
      fast: '0.2s',
      normal: '0.3s',
      slow: '0.5s'
    },

    // 加载提示文本
    loadingMessages: {
      parsing: '使用 Gemini AI 智能解析中...',
      generatingAudio: '正在生成旁白音频...',
      loadingPreview: '正在加载视频预览...',
      exporting: '正在导出视频...'
    },

    // 通知持续时间（毫秒）
    notificationDuration: 3000
  }
};

/**
 * 根据环境变量覆盖配置
 */
export function getConfig() {
  const config = { ...APP_CONFIG };

  // 从环境变量读取 Azure 配置
  if (import.meta.env.VITE_AZURE_SPEECH_REGION) {
    config.audio.azure.defaultRegion = import.meta.env.VITE_AZURE_SPEECH_REGION;
  }

  // 从环境变量读取 Gemini 配置
  if (import.meta.env.VITE_GEMINI_MODEL) {
    config.ai.gemini.model = import.meta.env.VITE_GEMINI_MODEL;
  }

  return config;
}

/**
 * 获取指定路径的配置值
 * @param {string} path - 配置路径，如 'audio.azure.defaultVoice'
 * @param {any} defaultValue - 默认值
 */
export function getConfigValue(path, defaultValue = null) {
  const config = getConfig();
  const keys = path.split('.');
  let value = config;

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return defaultValue;
    }
  }

  return value;
}

export default APP_CONFIG;
