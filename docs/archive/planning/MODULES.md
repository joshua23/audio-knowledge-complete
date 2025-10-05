# 模块架构文档

## 📚 概述

本项目采用模块化架构，将前端代码按功能拆分为独立的模块，提高代码的可维护性、可测试性和可扩展性。所有模块使用ES6模块系统（import/export），确保清晰的依赖关系和更好的代码组织。

## 🏗️ 模块结构

```
src/modules/
├── editor/           # 编辑器模块
│   ├── editor-main.js       # 编辑器主入口
│   ├── editor-ui.js          # UI交互管理
│   ├── text-parser.js        # 文本解析功能
│   ├── chapter-manager.js    # 章节管理
│   └── project-storage.js    # 项目存储
├── preview/          # 预览模块
│   ├── preview-main.js       # 预览主入口
│   ├── preview-ui.js         # UI交互管理
│   ├── video-player.js       # 视频播放控制
│   ├── subtitle-renderer.js  # 字幕渲染
│   └── preview-storage.js    # 预览数据加载
└── shared/           # 共享工具模块
    ├── dom-utils.js          # DOM操作工具
    ├── notification.js       # 通知提示功能
    └── validation.js         # 数据验证工具
```

## 📦 模块详细说明

### 一、编辑器模块（Editor Module）

#### 1. `editor-main.js` - 编辑器主入口
- **职责**：协调编辑器各模块，管理应用状态
- **主要功能**：
  - 初始化编辑器应用
  - 协调UI、章节管理、文本解析等模块
  - 管理项目状态和自动保存
- **对外接口**：
  ```javascript
  // 全局实例
  window.editorApp
  ```

#### 2. `editor-ui.js` - 编辑器UI交互
- **职责**：管理编辑器页面的所有UI元素和用户交互
- **主要功能**：
  - DOM元素缓存和管理
  - 事件监听器设置
  - UI状态更新
  - 键盘快捷键处理
- **导出类**：
  ```javascript
  export class EditorUI {
    initialize(callbacks)
    updateProjectInfo(project)
    updateTotalDuration(seconds)
    showLoading(message)
    hideLoading()
  }
  ```

#### 3. `text-parser.js` - 文本解析功能
- **职责**：将用户输入的文本智能解析为视频章节
- **主要功能**：
  - 文本清理和规范化
  - 章节识别和分割
  - 时长估算
  - AI解析接口（预留）
- **导出函数**：
  ```javascript
  export function mockParseText(text)
  export async function parseTextWithAI(text, config)
  export function optimizeChapters(chapters)
  ```

#### 4. `chapter-manager.js` - 章节管理
- **职责**：管理章节的增删改查和排序
- **主要功能**：
  - 章节CRUD操作
  - 拖拽排序
  - 章节验证
  - 批量导入导出
- **导出类**：
  ```javascript
  export class ChapterManager {
    initialize(chapters, onUpdate)
    addChapter(chapterData)
    editChapter(chapterId, updates)
    deleteChapter(chapterId)
    moveChapter(chapterId, newIndex)
  }
  ```

#### 5. `project-storage.js` - 项目数据存储
- **职责**：管理项目数据的本地存储
- **主要功能**：
  - 项目创建、保存、加载
  - 自动保存和草稿管理
  - 项目列表管理
  - 导入导出功能
- **导出函数**：
  ```javascript
  export function createProject(initialData)
  export function saveProject(project)
  export function loadProject()
  export function saveDraft(project)
  export function loadDraft()
  ```

### 二、预览模块（Preview Module）

#### 1. `preview-main.js` - 预览主入口
- **职责**：协调预览页面各模块
- **主要功能**：
  - 初始化预览应用
  - 协调播放器、字幕、UI等模块
  - 管理导出流程
- **对外接口**：
  ```javascript
  // 全局实例
  window.previewApp
  ```

#### 2. `preview-ui.js` - 预览界面UI
- **职责**：管理预览页面的UI交互
- **主要功能**：
  - 播放控制UI
  - 章节时间轴
  - 导出设置和进度显示
  - 键盘快捷键
- **导出类**：
  ```javascript
  export class PreviewUI {
    initialize(callbacks)
    updateProjectInfo(project)
    updateTimeDisplay(currentTime, duration)
    showExportModal()
    updateExportProgress(progress, status, message)
  }
  ```

#### 3. `video-player.js` - 视频播放控制
- **职责**：管理视频播放逻辑和渲染
- **主要功能**：
  - 播放/暂停控制
  - 进度控制和跳转
  - Canvas渲染
  - 全屏支持
- **导出类**：
  ```javascript
  export class VideoPlayer {
    initialize(config)
    play()
    pause()
    seek(time)
    setVolume(volume)
    toggleFullscreen()
  }
  ```

#### 4. `subtitle-renderer.js` - 字幕渲染
- **职责**：处理字幕的显示和同步
- **主要功能**：
  - 字幕时间轴同步
  - 样式自定义
  - 字幕导出（SRT/VTT）
  - 多语言支持（预留）
- **导出类**：
  ```javascript
  export class SubtitleRenderer {
    initialize(subtitles)
    update(currentTime)
    setEnabled(enabled)
    setStyle(customStyle)
    exportToSRT()
    exportToVTT()
  }
  ```

#### 5. `preview-storage.js` - 预览数据加载
- **职责**：加载和管理预览所需的数据
- **主要功能**：
  - 项目数据加载
  - 导出设置管理
  - 渲染历史记录
  - 播放状态保存
- **导出函数**：
  ```javascript
  export function loadProjectForPreview(projectId)
  export function getExportSettings()
  export function saveExportSettings(settings)
  export function estimateFileSize(duration, resolution, quality)
  export function estimateRenderTime(duration, quality)
  ```

### 三、共享工具模块（Shared Utilities）

#### 1. `dom-utils.js` - DOM操作工具
- **职责**：提供统一的DOM操作接口
- **主要功能**：
  - 元素选择和创建
  - 样式和内容设置
  - 事件监听器管理
  - 显示/隐藏控制
- **导出函数**：
  ```javascript
  export function getElement(selector)
  export function createElement(tagName, classNames, attributes)
  export function setContent(element, content, isHTML)
  export function addEventListeners(element, events)
  ```

#### 2. `notification.js` - 通知提示功能
- **职责**：统一的消息通知系统
- **主要功能**：
  - 成功/错误/警告/信息提示
  - 加载状态显示
  - 确认对话框
  - 自动消失和手动关闭
- **导出函数**：
  ```javascript
  export function showNotification(message, type, duration)
  export function showLoading(message)
  export function hideLoading()
  export function showConfirm(message)
  export function showPrompt(message, defaultValue)
  ```

#### 3. `validation.js` - 数据验证工具
- **职责**：提供数据验证和格式化功能
- **主要功能**：
  - 文本验证
  - 章节数据验证
  - 项目数据验证
  - 时长格式化
  - ID生成
- **导出函数**：
  ```javascript
  export function validateChapter(chapter)
  export function validateProject(project)
  export function formatDuration(seconds)
  export function generateId(prefix)
  export function sanitizeText(text)
  ```

## 🔗 模块依赖关系

```mermaid
graph TD
    A[editor-main.js] --> B[editor-ui.js]
    A --> C[text-parser.js]
    A --> D[chapter-manager.js]
    A --> E[project-storage.js]

    F[preview-main.js] --> G[preview-ui.js]
    F --> H[video-player.js]
    F --> I[subtitle-renderer.js]
    F --> J[preview-storage.js]

    B --> K[dom-utils.js]
    B --> L[notification.js]
    C --> M[validation.js]
    D --> K
    D --> L
    D --> M
    E --> M

    G --> K
    G --> M
    H --> M
    H --> J
    I --> K
    J --> M

    style A fill:#00ff88,color:#000
    style F fill:#00ff88,color:#000
```

## 💡 使用示例

### 在编辑器页面使用模块

```javascript
// editor.html
<script src="src/modules/editor/editor-main.js" type="module"></script>

// 在控制台访问应用实例
window.editorApp.handleSaveProject();
```

### 在预览页面使用模块

```javascript
// preview.html
<script src="src/modules/preview/preview-main.js" type="module"></script>

// 在控制台控制播放
window.previewApp.player.play();
window.previewApp.player.seek(30);
```

### 自定义模块扩展

```javascript
// 导入需要的模块
import { showNotification } from './shared/notification.js';
import { validateProject } from './shared/validation.js';

// 使用模块功能
const project = { ... };
const validation = validateProject(project);

if (validation.isValid) {
  showNotification('项目验证成功', 'success');
} else {
  showNotification('验证失败：' + validation.errors.join(', '), 'error');
}
```

## 🚀 开发指南

### 添加新模块

1. 在相应目录创建新的JS文件
2. 定义清晰的职责和接口
3. 使用ES6模块语法导出功能
4. 在主入口文件中导入和初始化
5. 更新本文档说明

### 模块开发原则

1. **单一职责**：每个模块只负责一个功能领域
2. **明确接口**：通过export明确对外接口
3. **低耦合**：减少模块间的直接依赖
4. **高内聚**：相关功能放在同一模块
5. **可测试**：便于单元测试的设计

### 命名规范

- 文件名：kebab-case（如 `text-parser.js`）
- 类名：PascalCase（如 `ChapterManager`）
- 函数名：camelCase（如 `parseText`）
- 常量：UPPER_SNAKE_CASE（如 `MAX_CHAPTERS`）

## 🐛 调试技巧

### 模块加载调试

```javascript
// 在模块顶部添加日志
console.log('Loading module: editor-ui.js');

// 在初始化时添加日志
initialize() {
  console.log('Initializing EditorUI...');
  // ...
}
```

### 查看模块依赖

使用浏览器开发工具的Network面板查看模块加载顺序和依赖关系。

### 断点调试

在Chrome DevTools中：
1. Sources面板找到模块文件
2. 点击行号设置断点
3. 刷新页面触发断点

## 📝 维护说明

### 版本管理

- 主要版本：大的架构变更
- 次要版本：新增模块或功能
- 补丁版本：bug修复和小优化

### 更新流程

1. 修改模块代码
2. 更新模块文档
3. 运行功能测试
4. 提交代码变更

## 🔄 迁移指南

### 从旧版本迁移

旧文件 | 新模块 | 说明
---|---|---
`src/scripts/editor.js` | `src/modules/editor/*` | 拆分为5个模块
`src/scripts/preview.js` | `src/modules/preview/*` | 拆分为5个模块
内联函数 | `src/modules/shared/*` | 提取为共享工具

### 兼容性说明

- 需要支持ES6模块的浏览器
- Chrome 61+, Firefox 60+, Safari 11+
- 不支持IE浏览器

## 📊 性能优化

### 模块懒加载

```javascript
// 按需加载模块
async function loadExportModule() {
  const { ExportManager } = await import('./export-manager.js');
  return new ExportManager();
}
```

### 缓存策略

- localStorage用于项目数据持久化
- sessionStorage用于临时状态
- 模块级别的内存缓存

## 🎯 未来规划

- [ ] 添加单元测试框架
- [ ] 实现模块热更新
- [ ] 添加TypeScript支持
- [ ] 集成构建工具（Vite/Webpack）
- [ ] 实现模块动态加载
- [ ] 添加性能监控

---

*最后更新：2024年*
*版本：1.0.0*