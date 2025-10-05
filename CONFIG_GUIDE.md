# 配置指南 (Configuration Guide)

本项目已将所有硬编码参数集中到配置文件中，方便为不同内容定制视频生成参数。

## 📁 配置文件位置

主配置文件：`src/config/app-config.js`

## 🎯 如何为不同内容定制配置

### 方式一：直接修改配置文件

编辑 `src/config/app-config.js`，修改对应的配置项：

```javascript
export const APP_CONFIG = {
  // AI 解析配置
  ai: {
    gemini: {
      model: 'gemini-2.5-flash',  // 可改为其他模型
      temperature: 0.5,            // 调整创造性（0-1）
      // ...
    }
  },

  // 音频配置
  audio: {
    azure: {
      defaultVoice: 'zh-CN-XiaoxiaoNeural',  // 更换语音
      prosody: {
        rate: '0%',   // 调整语速：-50% 到 +100%
        pitch: '0%'   // 调整音调：-50% 到 +50%
      }
    },
    wordsPerMinute: 150  // 朗读速度
  },

  // 字幕配置
  subtitle: {
    style: {
      fontSize: '22px',     // 字幕大小
      color: '#FFFFFF',     // 字幕颜色
      bottom: '40px'        // 底部距离
    },
    segmentation: {
      maxLength: 40         // 单句最大长度
    },
    timing: {
      delay: 0              // 字幕延迟（秒），正数=延后，负数=提前
    }
  },

  // 视频播放器配置
  player: {
    canvas: {
      width: 1920,          // 画布宽度
      height: 1080          // 画布高度
    },
    fps: 60,                // 帧率
    visual: {
      title: {
        color: '#00ff88',   // 标题颜色
        font: 'bold 80px Inter, sans-serif'
      }
    }
  }
}
```

### 方式二：使用环境变量

在 `.env` 文件中设置环境变量：

```bash
# Azure TTS 配置
VITE_AZURE_SPEECH_KEY=your_key_here
VITE_AZURE_SPEECH_REGION=eastus

# Gemini AI 配置
VITE_GEMINI_API_KEY=your_key_here
VITE_GEMINI_MODEL=gemini-2.5-flash
```

### 方式三：程序化获取配置

在代码中使用配置：

```javascript
import { getConfig, getConfigValue } from '@/config/app-config.js';

// 获取完整配置
const config = getConfig();

// 获取特定配置值
const voice = getConfigValue('audio.azure.defaultVoice', 'zh-CN-XiaoxiaoNeural');
const fps = getConfigValue('player.fps', 60);
```

## 🎨 常见定制场景

### 场景1：为儿童内容定制

```javascript
// 使用儿童语音，较慢的语速
audio: {
  azure: {
    defaultVoice: 'zh-CN-XiaoyiNeural',  // 儿童语音
    prosody: {
      rate: '-20%',   // 慢一些
      pitch: '+10%'   // 音调高一些
    }
  },
  wordsPerMinute: 120  // 慢速朗读
}

// 更大的字幕
subtitle: {
  style: {
    fontSize: '28px',
    fontWeight: '700'
  },
  segmentation: {
    maxLength: 30  // 更短的句子
  }
}
```

### 场景2：为教育内容定制

```javascript
// 使用专业语音，标准语速
audio: {
  azure: {
    defaultVoice: 'zh-CN-YunxiNeural',  // 成熟男声
    prosody: {
      rate: '0%',
      pitch: '0%'
    }
  },
  wordsPerMinute: 150
}

// AI 解析使用教育类提示词
ai: {
  gemini: {
    promptTemplate: `你是教育视频脚本专家...
    要求：
    1. 知识点清晰
    2. 逻辑严密
    3. 适合学习记忆
    ...`
  }
}
```

### 场景3：为商业演示定制

```javascript
// 使用商务语音
audio: {
  azure: {
    defaultVoice: 'zh-CN-YunyangNeural',  // 商务男声
    prosody: {
      rate: '+10%',   // 稍快
      pitch: '-5%'    // 稍低沉
    }
  }
}

// 更专业的视觉风格
player: {
  visual: {
    title: {
      color: '#0066cc',  // 商务蓝
      font: 'bold 72px "Microsoft YaHei", sans-serif'
    },
    background: {
      gradient: {
        start: '#1a1a2e',
        end: '#16213e'
      }
    }
  }
}
```

### 场景4：为新闻内容定制

```javascript
// 使用新闻播音语音
audio: {
  azure: {
    defaultVoice: 'zh-CN-XiaoxiaoNeural',
    prosody: {
      rate: '+5%',    // 略快
      pitch: '0%'
    }
  },
  wordsPerMinute: 180  // 新闻语速
}

// 更快的字幕切换
subtitle: {
  segmentation: {
    maxLength: 50  // 更长的句子
  }
}
```

## 📋 完整配置项说明

### AI 解析配置 (`ai`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `ai.gemini.model` | Gemini 模型名称 | `gemini-2.5-flash` |
| `ai.gemini.temperature` | 生成创造性（0-1） | `0.5` |
| `ai.gemini.maxOutputTokens` | 最大输出长度 | `8192` |
| `ai.gemini.promptTemplate` | 提示词模板 | 见配置文件 |

### 音频配置 (`audio`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `audio.azure.defaultRegion` | Azure 区域 | `eastus` |
| `audio.azure.defaultVoice` | 默认语音 | `zh-CN-XiaoxiaoNeural` |
| `audio.azure.outputFormat` | 音频格式 | `audio-24khz-48kbitrate-mono-mp3` |
| `audio.azure.prosody.rate` | 语速调整 | `0%` |
| `audio.azure.prosody.pitch` | 音调调整 | `0%` |
| `audio.azure.batchDelay` | 批量生成延迟（ms） | `500` |
| `audio.wordsPerMinute` | 中文朗读速度 | `150` |

### 视频播放器配置 (`player`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `player.canvas.width` | 画布宽度 | `1920` |
| `player.canvas.height` | 画布高度 | `1080` |
| `player.fps` | 帧率 | `60` |
| `player.playbackSpeed.min` | 最小播放速度 | `0.25` |
| `player.playbackSpeed.max` | 最大播放速度 | `2.0` |
| `player.seekStep` | 快进/快退秒数 | `5` |
| `player.visual.title.color` | 标题颜色 | `#00ff88` |
| `player.visual.title.font` | 标题字体 | `bold 80px Inter, sans-serif` |

### 字幕配置 (`subtitle`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `subtitle.style.fontSize` | 字体大小 | `22px` |
| `subtitle.style.color` | 文字颜色 | `#FFFFFF` |
| `subtitle.style.backgroundColor` | 背景颜色 | `rgba(0, 0, 0, 0.75)` |
| `subtitle.style.bottom` | 底部距离 | `40px` |
| `subtitle.segmentation.maxLength` | 单句最大长度 | `40` |
| `subtitle.timing.delay` | 字幕延迟（秒） | `0` |
| `subtitle.sizePresets.small` | 小号字体 | `18px` |
| `subtitle.sizePresets.medium` | 中号字体 | `24px` |
| `subtitle.sizePresets.large` | 大号字体 | `32px` |

### 项目存储配置 (`storage`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `storage.defaultProject.title` | 默认项目标题 | `未命名项目` |
| `storage.defaultProject.voice` | 默认语音 | `zh-CN-XiaoxiaoNeural` |
| `storage.maxProjectsInList` | 项目列表最大数量 | `20` |
| `storage.autoSave.intervalMs` | 自动保存间隔 | `30000` |
| `storage.autoSave.debounceMs` | 自动保存防抖 | `3000` |

### 导出设置配置 (`export`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `export.resolutions` | 分辨率选项 | `1080p, 720p, 4k` |
| `export.qualities` | 质量选项 | `low, medium, high` |
| `export.fileSizeEstimate` | 文件大小估算 | 见配置文件 |
| `export.renderTimeEstimate` | 渲染时间估算 | 见配置文件 |

## 🌐 Azure TTS 可用语音列表

### 中文语音

| 语音名称 | 性别 | 风格 | 适用场景 |
|----------|------|------|----------|
| `zh-CN-XiaoxiaoNeural` | 女 | 温暖亲切 | 通用、教育 |
| `zh-CN-YunxiNeural` | 男 | 成熟稳重 | 教育、商务 |
| `zh-CN-YunyangNeural` | 男 | 专业商务 | 新闻、商业 |
| `zh-CN-XiaoyiNeural` | 女 | 活泼年轻 | 儿童、娱乐 |
| `zh-CN-YunjianNeural` | 男 | 播音风格 | 新闻、纪录片 |
| `zh-CN-XiaochenNeural` | 女 | 情感丰富 | 故事、情感类 |
| `zh-CN-XiaohanNeural` | 女 | 平和稳定 | 冥想、助眠 |
| `zh-CN-XiaomengNeural` | 女 | 甜美可爱 | 广告、营销 |
| `zh-CN-XiaomoNeural` | 女 | 温柔体贴 | 客服、助手 |
| `zh-CN-XiaoqiuNeural` | 女 | 知性优雅 | 文化、艺术 |

完整列表：https://learn.microsoft.com/zh-cn/azure/ai-services/speech-service/language-support

## 🔧 实用工具函数

### 在代码中使用配置

```javascript
// 导入配置工具
import { getConfig, getConfigValue } from '@/config/app-config.js';

// 示例1：获取完整配置
const config = getConfig();
console.log(config.audio.azure.defaultVoice);

// 示例2：获取特定值（支持默认值）
const voice = getConfigValue('audio.azure.defaultVoice', 'fallback-voice');
const fps = getConfigValue('player.fps', 60);

// 示例3：深层嵌套路径
const titleColor = getConfigValue('player.visual.title.color', '#ffffff');
```

### 覆盖默认配置

```javascript
import APP_CONFIG from '@/config/app-config.js';

// 创建定制配置
const customConfig = {
  ...APP_CONFIG,
  audio: {
    ...APP_CONFIG.audio,
    azure: {
      ...APP_CONFIG.audio.azure,
      defaultVoice: 'zh-CN-YunxiNeural'  // 覆盖语音
    }
  }
};
```

## 📝 最佳实践

1. **为不同内容类型创建配置预设**
   ```javascript
   // config/presets/education.js
   export const educationPreset = {
     audio: { azure: { defaultVoice: 'zh-CN-YunxiNeural' } },
     subtitle: { segmentation: { maxLength: 35 } }
   };
   ```

2. **使用环境变量管理敏感信息**
   - API keys 永远不要硬编码
   - 使用 `.env` 文件（不要提交到版本控制）

3. **记录配置变更**
   - 每次重要配置修改都要记录原因
   - 为特定内容创建配置时，注释说明用途

4. **测试配置效果**
   - 修改配置后先用短文本测试
   - 验证音频、字幕、视觉效果是否符合预期

## 🚀 快速开始

1. 复制配置文件模板：
   ```bash
   cp src/config/app-config.js src/config/my-config.js
   ```

2. 修改 `my-config.js` 中的配置

3. 在代码中导入定制配置：
   ```javascript
   import APP_CONFIG from '@/config/my-config.js';
   ```

4. 测试效果并迭代优化

## 🔧 故障排除：字幕与音频不同步

### 问题症状

如果您发现字幕显示比音频旁白提前或延后，可以使用字幕延迟功能修复：

### 解决方案

**方法一：全局调整**（推荐）

编辑 `src/config/app-config.js`：

```javascript
subtitle: {
  timing: {
    delay: 1.5   // 延后1.5秒显示（字幕提前时使用正数）
    // delay: -1.5  // 提前1.5秒显示（字幕延后时使用负数）
  }
}
```

**方法二：运行时动态调整**

在浏览器控制台中测试不同的延迟值：

```javascript
// 打开预览页面，在控制台执行：
previewApp.subtitleRenderer.setSubtitleDelay(1.5);  // 延后1.5秒
previewApp.subtitleRenderer.setSubtitleDelay(-1.0); // 提前1秒
```

### 调整步骤

1. **播放视频观察问题**
   - 如果字幕比音频早出现 → 使用**正数**延迟
   - 如果字幕比音频晚出现 → 使用**负数**延迟

2. **确定延迟量**
   - 从小幅调整开始（如 ±0.5 秒）
   - 逐步测试到同步为止

3. **验证效果**
   - 播放多个章节确认所有字幕都已同步
   - 特别注意章节过渡处的同步情况

### 示例场景

**场景1：字幕提前2秒显示**
```javascript
// 修改配置，延后2秒
subtitle: {
  timing: { delay: 2.0 }
}
```

**场景2：字幕延后1秒显示**
```javascript
// 修改配置，提前1秒
subtitle: {
  timing: { delay: -1.0 }
}
```

### 注意事项

- 延迟值对所有字幕全局生效
- 修改后需刷新预览页面查看效果
- 建议先用短视频测试，找到最佳延迟值后再应用到完整视频

---

💡 提示：配置文件的设计目标是**灵活**和**可维护**。所有硬编码值已移除，您可以轻松为不同内容定制视频生成效果。
