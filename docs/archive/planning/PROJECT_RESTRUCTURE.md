# 项目架构重构方案

> **基于Remotion框架的视频生成Web应用 - 完整重构指南**

---

## 📋 目录

- [当前问题诊断](#当前问题诊断)
- [推荐架构方案](#推荐架构方案)
- [目录结构规划](#目录结构规划)
- [模块划分方案](#模块划分方案)
- [设计系统架构](#设计系统架构)
- [实施路线图](#实施路线图)

---

## 🔍 当前问题诊断

### 架构层面问题

#### 1. **Remotion集成断裂** ❌
- Remotion组件（`src/remotion/`）完全独立，未与前端页面集成
- `preview.html` 应该嵌入Remotion Player，但当前只是静态模拟
- 缺少数据流转：用户输入 → AI解析 → Remotion渲染

#### 2. **技术栈混乱** ❌
- TypeScript（Remotion）和JavaScript（页面逻辑）混用
- Vite构建未正确处理多页面应用
- HTML文件直接引用JS，未利用模块化

#### 3. **功能模块边界不清** ❌
- Demo演示与真实功能混在一起
- 编辑器和预览器数据传递不明确
- AI服务集成点不清楚

#### 4. **设计系统分散** ❌
- 样式文件零散（`home.css`, `editor.css`, `preview.css`）
- 组件样式和页面样式混在一起
- Remotion视频设计系统与Web UI未打通
- 演示模块样式内嵌在`home.css`中

### 用户流程断裂

```
当前断裂的流程：
首页Demo → ❌ → 编辑器 → ❌ → Remotion预览 → ❌ → 视频导出

应有的流程：
首页Demo → 编辑器(输入) → AI解析 → Remotion渲染 → 预览/导出
```

---

## 🎯 推荐架构方案

### 整体架构图

```
┌─────────────────────────────────────────────────────────┐
│                   Presentation Layer                     │
│              (React + TypeScript + Vite)                 │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │  首页    │  │  编辑器  │  │  预览器  │  │ 素材库 │  │
│  │  (Demo)  │→ │ (Editor) │→ │(Preview) │  │(Assets)│  │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘  │
│                      ↓              ↓                    │
├─────────────────────────────────────────────────────────┤
│                     Service Layer                        │
│                  (API Integration)                       │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  AI服务  │  │  TTS服务 │  │ 视频服务 │              │
│  │ (Claude) │  │  (Azure) │  │(Composer)│              │
│  └──────────┘  └──────────┘  └──────────┘              │
│                      ↓                                   │
├─────────────────────────────────────────────────────────┤
│                  Video Rendering Layer                   │
│                    (Remotion 4.x)                        │
│                                                          │
│  ┌──────────────────────────────────────────────┐       │
│  │          Remotion Composition                 │       │
│  │   (Sequences, Components, Animations)         │       │
│  └──────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────┘
```

### 技术栈确认

```typescript
export const techStack = {
  // 核心框架
  video: 'Remotion 4.x',           // 视频渲染引擎
  frontend: 'React 18 + TypeScript', // UI框架
  build: 'Vite 5.x',                // 构建工具

  // 状态管理
  state: 'Zustand',                 // 轻量级状态管理

  // 路由
  routing: 'React Router v6',       // 单页应用路由

  // 样式方案
  styling: 'CSS Modules + CSS Variables', // 模块化样式

  // API集成
  http: 'Fetch API + React Query',  // 数据请求

  // 开发工具
  linting: 'ESLint + Prettier',
  testing: 'Vitest + Testing Library'
};
```

---

## 📂 目录结构规划

### 完整目录树

```
video-platform/
├── 📄 配置文件
│   ├── package.json               # 依赖管理
│   ├── vite.config.ts             # Vite配置（处理Remotion）
│   ├── remotion.config.ts         # Remotion配置
│   ├── tsconfig.json              # TypeScript配置
│   ├── .env.example               # 环境变量模板
│   └── .env                       # 环境变量（本地）
│
├── 📁 src/
│   ├── 📁 app/                   # 🌐 Web应用层
│   │   ├── main.tsx              # React应用入口
│   │   ├── App.tsx               # 路由配置
│   │   │
│   │   ├── 📁 pages/             # 页面组件
│   │   │   ├── HomePage/         # 首页
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── sections/     # 页面区块
│   │   │   │   └── DemoModal/    # 演示模态框
│   │   │   ├── EditorPage/       # 编辑器页面
│   │   │   │   ├── EditorPage.tsx
│   │   │   │   └── components/   # 页面组件
│   │   │   ├── PreviewPage/      # 预览页面
│   │   │   │   ├── PreviewPage.tsx
│   │   │   │   └── RemotionPlayer.tsx # Remotion Player集成
│   │   │   ├── AssetsPage/       # 素材库
│   │   │   └── HelpPage/         # 帮助中心
│   │   │
│   │   ├── 📁 layouts/           # 布局组件
│   │   │   ├── AppLayout.tsx     # 应用布局
│   │   │   ├── EditorLayout.tsx  # 编辑器布局
│   │   │   └── NavBar.tsx        # 导航栏
│   │   │
│   │   └── 📁 routes/            # 路由配置
│   │       └── index.tsx
│   │
│   ├── 📁 components/            # 🧩 组件库
│   │   ├── 📁 primitives/        # 原子组件
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   ├── Modal/
│   │   │   └── Icon/
│   │   │
│   │   ├── 📁 molecules/         # 分子组件
│   │   │   ├── FormField/
│   │   │   ├── MediaCard/
│   │   │   ├── Notification/
│   │   │   └── ProgressBar/
│   │   │
│   │   ├── 📁 organisms/         # 有机组件
│   │   │   ├── Editor/           # 编辑器组件
│   │   │   │   ├── TextEditor/
│   │   │   │   ├── ConfigPanel/
│   │   │   │   └── ChapterList/
│   │   │   ├── Timeline/         # 时间轴
│   │   │   └── PlayerControls/   # 播放控制
│   │   │
│   │   └── 📁 templates/         # 模板组件
│   │       ├── PageTemplate/
│   │       └── WorkspaceTemplate/
│   │
│   ├── 📁 video/                 # 🎬 Remotion视频层
│   │   ├── Root.tsx              # Remotion根组件
│   │   ├── Composition.tsx       # 视频合成定义
│   │   │
│   │   ├── 📁 sequences/         # 视频序列
│   │   │   ├── OpeningSequence.tsx
│   │   │   ├── ChapterSequence.tsx
│   │   │   └── ClosingSequence.tsx
│   │   │
│   │   ├── 📁 components/        # 视频组件
│   │   │   ├── AnimatedText.tsx
│   │   │   ├── Narration.tsx
│   │   │   ├── Background.tsx
│   │   │   ├── Transition.tsx
│   │   │   └── DataViz.tsx
│   │   │
│   │   └── 📁 design/            # 视频设计系统
│   │       ├── theme.ts          # 视频主题
│   │       ├── animations.ts     # 动画配置
│   │       └── compositions.ts   # 组合配置
│   │
│   ├── 📁 services/              # 🔧 服务层
│   │   ├── 📁 ai/               # AI服务
│   │   │   ├── claude.service.ts    # Claude API
│   │   │   └── parser.service.ts    # 文本解析
│   │   ├── 📁 tts/              # TTS服务
│   │   │   └── azure.service.ts     # Azure TTS
│   │   ├── 📁 video/            # 视频服务
│   │   │   ├── composer.service.ts  # 视频组合
│   │   │   └── renderer.service.ts  # 渲染服务
│   │   └── 📁 storage/          # 存储服务
│   │       └── localStorage.service.ts
│   │
│   ├── 📁 store/                 # 📦 状态管理
│   │   ├── project.store.ts      # 项目数据
│   │   ├── editor.store.ts       # 编辑器状态
│   │   └── video.store.ts        # 视频配置
│   │
│   ├── 📁 design-system/         # 🎨 设计系统
│   │   ├── 📁 tokens/           # 设计令牌
│   │   │   ├── colors.ts
│   │   │   ├── typography.ts
│   │   │   ├── spacing.ts
│   │   │   └── animations.ts
│   │   ├── 📁 themes/           # 主题配置
│   │   │   ├── dark.theme.ts
│   │   │   └── video.theme.ts
│   │   └── 📁 utils/            # 设计工具
│   │       └── theme-provider.tsx
│   │
│   ├── 📁 styles/                # 💅 样式文件
│   │   ├── 📁 foundation/       # 基础样式
│   │   │   ├── reset.css
│   │   │   ├── variables.css    # CSS变量
│   │   │   ├── typography.css
│   │   │   └── utilities.css
│   │   ├── 📁 themes/           # 主题样式
│   │   │   ├── dark.css
│   │   │   └── neon.css
│   │   └── 📁 layouts/          # 布局样式
│   │       ├── app-layout.css
│   │       └── editor-layout.css
│   │
│   ├── 📁 types/                 # 📝 TypeScript类型
│   │   ├── video.types.ts
│   │   ├── project.types.ts
│   │   └── api.types.ts
│   │
│   ├── 📁 utils/                 # 🛠️ 工具函数
│   │   ├── format.ts
│   │   ├── validation.ts
│   │   └── helpers.ts
│   │
│   └── 📁 hooks/                 # 🪝 自定义Hooks
│       ├── useProject.ts
│       ├── useVideoPlayer.ts
│       └── useAIParser.ts
│
├── 📁 public/                     # 静态资源
│   ├── 📁 assets/
│   │   ├── images/
│   │   ├── audio/
│   │   └── fonts/
│   └── 📁 demo/                  # 演示资源
│       └── sample-videos/
│
├── 📁 scripts/                    # 构建脚本
│   ├── generate-audio.js          # TTS批量生成
│   └── render-video.js            # 视频渲染脚本
│
└── 📁 docs/                       # 文档
    ├── DESIGN_SYSTEM.md           # 设计系统文档
    ├── API_GUIDE.md               # API使用指南
    └── DEVELOPMENT.md             # 开发指南
```

---

## 🧩 模块划分方案

### 1. 演示模块（Demo Module）

**目的**：产品展示，无需登录

**位置**：`src/app/pages/HomePage/DemoModal/`

**特点**：
- ✅ 预置演示文本
- ✅ 预渲染的视频样例
- ✅ 简化的交互流程
- ✅ 纯前端实现，无API调用

**组件结构**：
```typescript
DemoModal/
├── DemoModal.tsx           # 模态框容器
├── DemoSteps/              # 演示步骤
│   ├── Step1_TextInput.tsx # 文本输入演示
│   ├── Step2_AIAnalysis.tsx # AI分析演示
│   └── Step3_VideoPreview.tsx # 视频预览演示
└── DemoModal.module.css    # 样式
```

### 2. 编辑器模块（Editor Module）

**目的**：用户输入和配置

**位置**：`src/app/pages/EditorPage/`

**功能**：
- 文本输入界面
- AI解析触发
- 视频参数配置
- 章节管理
- 实时预览

**组件结构**：
```typescript
EditorPage/
├── EditorPage.tsx          # 主页面
├── components/
│   ├── TextPanel/          # 文本输入区
│   ├── ChapterPanel/       # 章节管理区
│   ├── ConfigPanel/        # 配置面板
│   └── PreviewPanel/       # 预览面板
└── hooks/
    └── useEditor.ts        # 编辑器逻辑
```

### 3. 预览渲染模块（Preview & Render Module）

**目的**：视频预览和导出

**位置**：`src/app/pages/PreviewPage/`

**核心**：集成Remotion Player

**组件结构**：
```typescript
PreviewPage/
├── PreviewPage.tsx         # 主页面
├── RemotionPlayer.tsx      # Remotion Player集成
├── ExportPanel.tsx         # 导出设置
└── PlayerControls.tsx      # 播放控制
```

**关键实现**：
```tsx
// RemotionPlayer.tsx
import { Player } from '@remotion/player';
import { VideoComposition } from '@/video/Composition';

export function RemotionPlayer({ config }) {
  return (
    <Player
      component={VideoComposition}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={60}
      durationInFrames={config.totalFrames}
      inputProps={config}
      controls
    />
  );
}
```

### 4. 服务集成模块（Service Module）

**目的**：AI和音频服务

**位置**：`src/services/`

**服务清单**：
```typescript
// ai/claude.service.ts - Claude API集成
export class ClaudeService {
  async parseText(text: string): Promise<ParsedChapters> {
    // Claude API调用
  }
}

// tts/azure.service.ts - Azure TTS集成
export class AzureTTSService {
  async generateNarration(text: string, voice: string): Promise<AudioBlob> {
    // Azure TTS调用
  }
}

// video/composer.service.ts - 视频组合
export class VideoComposer {
  composeVideo(chapters: Chapter[]): RemotionProps {
    // 组合Remotion配置
  }
}
```

---

## 🎨 设计系统架构

### 统一设计系统（UDS）

```
┌─────────────────────────────────────────────────┐
│          Unified Design System (UDS)            │
│         统一设计系统 - 暗黑+荧光绿主题            │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────┐        ┌──────────────┐      │
│  │   Web UI     │        │  Video UI    │      │
│  │  Design      │◄──────►│   Design     │      │
│  │   System     │ Shared │   System     │      │
│  └──────────────┘ Tokens └──────────────┘      │
│         ▲                        ▲              │
│         │                        │              │
│  ┌──────┴──────┐         ┌──────┴──────┐      │
│  │  App Layer  │         │Video Layer  │      │
│  │ Components  │         │ Components  │      │
│  └─────────────┘         └─────────────┘      │
└─────────────────────────────────────────────────┘
```

### 设计令牌系统

```typescript
// design-system/tokens/colors.ts
export const colors = {
  // 品牌色 - Web和Video共享
  brand: {
    neonGreen: '#00FF88',
    neonGreenGlow: 'rgba(0, 255, 136, 0.5)',
    dark: '#0A0E1B',
    darkGradient: 'linear-gradient(135deg, #0A0E1B 0%, #1A1F2E 100%)'
  },

  // Web UI特定
  ui: {
    background: '#0A0A0B',
    surface: '#1A1A1B',
    border: 'rgba(255, 255, 255, 0.1)',
    text: {
      primary: '#FFFFFF',
      secondary: 'rgba(255, 255, 255, 0.7)',
      muted: 'rgba(255, 255, 255, 0.4)'
    }
  },

  // Video特定
  video: {
    overlay: 'rgba(0, 0, 0, 0.8)',
    highlight: '#00FF88',
    shadow: 'rgba(0, 255, 136, 0.3)'
  }
};
```

### CSS变量定义

```css
/* styles/foundation/variables.css */
:root {
  /* === 1. 设计令牌层 === */
  --token-color-neon: #00FF88;
  --token-color-dark: #0A0E1B;
  --token-space-unit: 8px;
  --token-radius-base: 8px;

  /* === 2. 语义化变量层 === */
  --color-brand: var(--token-color-neon);
  --color-background: var(--token-color-dark);
  --space-xs: calc(var(--token-space-unit) * 1);
  --space-sm: calc(var(--token-space-unit) * 2);
  --space-md: calc(var(--token-space-unit) * 3);
  --space-lg: calc(var(--token-space-unit) * 4);
  --space-xl: calc(var(--token-space-unit) * 6);
  --space-xxl: calc(var(--token-space-unit) * 8);

  /* === 3. 组件变量层 === */
  --button-bg-primary: var(--color-brand);
  --button-padding: var(--space-sm) var(--space-lg);
  --editor-panel-gap: var(--space-lg);
  --timeline-height: 60px;
}
```

### 组件样式模块化

```typescript
// 使用CSS Modules
import styles from './Button.module.css';

export function Button({ variant = 'primary', children }) {
  return (
    <button className={styles[variant]}>
      {children}
    </button>
  );
}
```

---

## 🚀 实施路线图

### 阶段一：基础架构调整（P0 - 第1-2周）

#### 目标：建立正确的Remotion集成基础

**1.1 统一技术栈**（第1周）
- [ ] 将所有JS文件迁移到TypeScript
- [ ] 配置Vite正确处理Remotion
- [ ] 建立统一的构建流程
- [ ] 配置ESLint + Prettier

**1.2 目录结构重组**（第1周）
- [ ] 创建新的目录结构
- [ ] 迁移现有组件到新位置
- [ ] 更新导入路径

**1.3 集成Remotion Player**（第2周）
- [ ] 安装依赖：`@remotion/player`
- [ ] 创建RemotionPlayer组件
- [ ] 在PreviewPage中集成Player
- [ ] 测试视频渲染

**1.4 建立数据流**（第2周）
- [ ] 实现状态管理（Zustand）
- [ ] 连接编辑器 → Remotion的数据管道
- [ ] 实现配置持久化

### 阶段二：功能模块完善（P1 - 第3-4周）

#### 目标：实现完整的用户流程

**2.1 完善编辑器**（第3周）
- [ ] 重构TextEditor组件
- [ ] 实现ChapterPanel
- [ ] 创建ConfigPanel
- [ ] 添加实时预览

**2.2 服务集成**（第3-4周）
- [ ] 配置环境变量（.env）
- [ ] 实现Claude API服务
- [ ] 实现Azure TTS服务
- [ ] 错误处理和重试机制

**2.3 优化演示模块**（第4周）
- [ ] 将Demo抽离为独立组件
- [ ] 优化演示流程
- [ ] 添加引导提示

### 阶段三：体验优化（P2 - 第5-6周）

#### 目标：提升产品质量

**3.1 性能优化**（第5周）
- [ ] 视频渲染优化
- [ ] 实现缓存策略
- [ ] 代码分割和懒加载

**3.2 UI/UX提升**（第6周）
- [ ] 完善响应式设计
- [ ] 优化动画和过渡
- [ ] 改进错误提示

**3.3 文档完善**（第6周）
- [ ] 编写开发文档
- [ ] 完善组件文档
- [ ] 创建Storybook

---

## ✅ 立即执行清单

### 1. 环境配置

```bash
# 创建环境变量文件
cp .env.example .env

# 编辑 .env 文件
VITE_CLAUDE_API_KEY=your_claude_api_key
VITE_AZURE_SPEECH_KEY=your_azure_key
VITE_AZURE_SPEECH_REGION=eastus
```

### 2. 安装依赖

```bash
# 核心依赖
npm install @remotion/player zustand react-router-dom

# 开发依赖
npm install -D @types/react @types/node
npm install -D eslint prettier
```

### 3. 配置Vite支持Remotion

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['remotion', '@remotion/player']
  },
  resolve: {
    alias: {
      '@': '/src',
      '@app': '/src/app',
      '@components': '/src/components',
      '@video': '/src/video',
      '@services': '/src/services',
      '@store': '/src/store',
      '@design': '/src/design-system'
    }
  }
});
```

### 4. 创建入口文件

```tsx
// src/app/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import '@/styles/foundation/reset.css';
import '@/styles/foundation/variables.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

```tsx
// src/app/App.tsx
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage/HomePage';
import EditorPage from './pages/EditorPage/EditorPage';
import PreviewPage from './pages/PreviewPage/PreviewPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/editor" element={<EditorPage />} />
      <Route path="/preview" element={<PreviewPage />} />
    </Routes>
  );
}
```

### 5. 更新HTML入口

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>VideoGen AI - 智能视频生成平台</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/app/main.tsx"></script>
</body>
</html>
```

---

## 📊 迁移对照表

| 旧文件 | 新位置 | 说明 |
|:------|:------|:-----|
| `index.html` | `src/app/pages/HomePage/` | 转为React组件 |
| `editor.html` | `src/app/pages/EditorPage/` | 转为React组件 |
| `preview.html` | `src/app/pages/PreviewPage/` | 集成Remotion Player |
| `src/scripts/home.js` | `src/app/pages/HomePage/` | 迁移到TypeScript |
| `src/scripts/editor.js` | `src/app/pages/EditorPage/` | 迁移到TypeScript |
| `src/scripts/preview.js` | `src/app/pages/PreviewPage/` | 迁移到TypeScript |
| `src/styles/globals.css` | `src/styles/foundation/` | 拆分为多个文件 |
| `src/remotion/` | `src/video/` | 保持Remotion组件 |
| `src/utils/aiParser.ts` | `src/services/ai/` | 重组为服务 |

---

## 🎯 关键成功指标

重构完成后应达成：

- ✅ Remotion Player正确集成，能实时预览视频
- ✅ 编辑器 → 预览的数据流畅通
- ✅ Claude API和Azure TTS正常工作
- ✅ 统一的TypeScript代码库
- ✅ 清晰的模块边界和代码组织
- ✅ 完整的设计系统和组件库
- ✅ 良好的开发体验和文档

---

## 📚 相关文档

- [DESIGN_SPEC.md](./DESIGN_SPEC.md) - 设计规范
- [API_SETUP.md](./API_SETUP.md) - API配置指南
- [DEMO_TEST.md](./DEMO_TEST.md) - 演示功能测试
- [CLAUDE.md](./CLAUDE.md) - Remotion项目架构

---

**重构原则**：
1. 保持Remotion框架的核心地位
2. 清晰分离Web UI层和视频渲染层
3. 统一技术栈（全TypeScript）
4. 模块化、可维护、可扩展
